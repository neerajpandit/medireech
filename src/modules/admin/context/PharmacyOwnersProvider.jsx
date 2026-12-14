import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { OWNER_INVITATION_TTL_MS, OWNER_SETUP_METHOD } from '../../../constants/pharmacyOwners'
import { adminApi } from '../../../services/adminApi'
import { mapPharmacyOwnerFromApi, mapPlatformPharmacyFromApi } from '../utils/adminMappers'
import { createAuditEntry } from '../utils/auditLogger'
import {
  canCreateInvitation,
  invitationExpiryFrom,
  isEmailUsedByActiveOwner,
  resolveEffectiveCredentialStatus,
  resolveEffectiveInvitationStatus,
} from '../utils/ownerQueries'
import {
  canReactivateOwnerAccount,
  credentialExpiryFrom,
  generateMockTempPassword,
  historyEntry,
} from '../utils/ownerWorkflow'

const PharmacyOwnersContext = createContext(null)

function appendHistory(historyMap, ownerId, entry) {
  return { ...historyMap, [ownerId]: [entry, ...(historyMap[ownerId] ?? [])] }
}

function ownerAudit(appendAudit, actor, action, ownerId, pharmacyId, metadata = {}) {
  appendAudit?.(
    createAuditEntry({
      actor,
      action,
      category: 'OWNER_INVITATION',
      targetEntity: 'PharmacyOwner',
      targetId: ownerId,
      metadata: { pharmacyId, ...metadata },
    }),
  )
}

function upsertOwnerRecord(current, payload, ownerId, sentAt, patch) {
  const existing = current.find((row) => row.pharmacyId === payload.pharmacyId)
  const base = {
    fullName: payload.fullName,
    email: payload.email,
    mobile: payload.mobile,
    role: 'PHARMACY_OWNER',
    accountStatus: 'INVITED',
    setupCompleted: false,
    deactivation: null,
    mustChangePassword: patch.mustChangePassword ?? false,
    accountSetupMethod: patch.accountSetupMethod,
    activatedAt: null,
    lastLoginAt: null,
    ...patch,
  }
  if (existing) {
    return current.map((row) =>
      row.pharmacyId === payload.pharmacyId ? { ...row, ...base, createdAt: row.createdAt ?? sentAt } : row,
    )
  }
  return [
    ...current,
    {
      id: ownerId,
      pharmacyId: payload.pharmacyId,
      createdAt: sentAt,
      ...base,
    },
  ]
}

export function PharmacyOwnersProvider({ children, appendAudit }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [pharmacies, setPharmacies] = useState([])
  const [ownerRecords, setOwnerRecords] = useState([])
  const [invitations, setInvitations] = useState([])
  const [credentials, setCredentials] = useState([])
  const [history, setHistory] = useState({})

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    Promise.all([
      adminApi.listPharmacyOwners({ limit: 100 }),
      adminApi.listPharmacies({ limit: 100 }),
    ])
      .then(([ownersResult, pharmaciesResult]) => {
        setOwnerRecords((ownersResult.data.owners || []).map(mapPharmacyOwnerFromApi))
        setPharmacies((pharmaciesResult.data.pharmacies || []).map(mapPlatformPharmacyFromApi))
        setInvitations([])
        setCredentials([])
        setHistory({})
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load owner accounts.' })
      })
  }, [loadState.status])

  const getOwnerById = useCallback(
    (ownerId) => ownerRecords.find((record) => record.id === ownerId) ?? null,
    [ownerRecords],
  )

  const getPharmacyById = useCallback(
    (pharmacyId) => pharmacies.find((pharmacy) => pharmacy.id === pharmacyId) ?? null,
    [pharmacies],
  )

  const getInvitationById = useCallback(
    (invitationId) => invitations.find((inv) => inv.id === invitationId) ?? null,
    [invitations],
  )

  const getCredentialById = useCallback(
    (credentialId) => credentials.find((cred) => cred.id === credentialId) ?? null,
    [credentials],
  )

  const getCredentialsForOwner = useCallback(
    (ownerId) => credentials.filter((cred) => cred.ownerRecordId === ownerId).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)),
    [credentials],
  )

  const getHistoryForOwner = useCallback((ownerId) => history[ownerId] ?? [], [history])

  const createOwnerAccount = useCallback(
    async (payload, actor) => {
      const setupMethod = payload.setupMethod ?? OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION
      const pharmacy = pharmacies.find((row) => row.id === payload.pharmacyId)
      const ownerRecord = ownerRecords.find((row) => row.pharmacyId === payload.pharmacyId)
      const check = canCreateInvitation(pharmacy, ownerRecord, invitations, credentials)
      if (!check.ok) {
        toast.error(check.reason)
        return { ok: false }
      }
      if (isEmailUsedByActiveOwner(payload.email, ownerRecords, ownerRecord?.id)) {
        toast.error('This email is already associated with another owner account.')
        return { ok: false }
      }

      const username = (payload.username || payload.email.split('@')[0]).trim().toLowerCase()
      const password = payload.password || generateMockTempPassword()

      try {
        const result = await adminApi.invitePharmacyOwner({
          fullName: payload.fullName,
          username,
          password,
          email: payload.email,
          mobileNumber: payload.mobile,
          pharmacyId: payload.pharmacyId,
        })
        const owner = mapPharmacyOwnerFromApi({
          ...result.owner,
          pharmacy: pharmacy
            ? { id: pharmacy.id, pharmacyName: pharmacy.pharmacy?.name, verificationStatus: pharmacy.verificationStatus }
            : result.owner?.pharmacy,
        })
        owner.pharmacyId = payload.pharmacyId
        setOwnerRecords((current) => {
          const exists = current.some((row) => row.id === owner.id || row.pharmacyId === payload.pharmacyId)
          if (!exists) return [...current, owner]
          return current.map((row) => (row.id === owner.id || row.pharmacyId === payload.pharmacyId ? { ...row, ...owner } : row))
        })
        ownerAudit(appendAudit, actor, 'PHARMACY_OWNER_CREATED', owner.id, payload.pharmacyId, {
          accountSetupMethod: setupMethod,
        })
        toast.success('Pharmacy owner account created')
        return {
          ok: true,
          ownerId: owner.id,
          setupMethod,
          tempPassword: setupMethod === OWNER_SETUP_METHOD.TEMPORARY_PASSWORD ? password : null,
          invitationId: owner.id,
        }
      } catch (error) {
        toast.error(error.message ?? 'Unable to create pharmacy owner')
        return { ok: false }
      }
    },
    [pharmacies, ownerRecords, invitations, credentials, appendAudit],
  )

  const createInvitation = useCallback(
    (payload, adminName) => {
      const result = createOwnerAccount(
        { ...payload, setupMethod: OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION },
        { name: adminName, role: 'SUPER_ADMIN', id: adminName },
      )
      return result.ok ? result.invitationId : null
    },
    [createOwnerAccount],
  )

  const resendInvitation = useCallback(
    (invitationId, actor) => {
      const adminName = typeof actor === 'string' ? actor : actor.name
      const existing = invitations.find((inv) => inv.id === invitationId)
      if (!existing || resolveEffectiveInvitationStatus(existing) !== 'PENDING') {
        toast.error('Only pending invitations can be resent.')
        return
      }
      const owner = ownerRecords.find((row) => row.id === existing.ownerRecordId)
      if (owner?.accountStatus === 'ACTIVE') {
        toast.error('Cannot resend invitation for an activated owner account.')
        return
      }
      const sentAt = new Date().toISOString()
      const newInvitationId = `inv_${existing.pharmacyId}_${Date.now()}`
      const replacement = {
        ...existing,
        id: newInvitationId,
        status: 'PENDING',
        sentAt,
        expiresAt: invitationExpiryFrom(sentAt),
        lastResentAt: sentAt,
        createdBy: adminName,
      }
      setInvitations((current) => [
        ...current.map((inv) =>
          inv.id === invitationId ? { ...inv, status: 'REVOKED', revokedAt: sentAt } : inv,
        ),
        replacement,
      ])
      setOwnerRecords((current) =>
        current.map((row) =>
          row.activeInvitationId === invitationId
            ? { ...row, activeInvitationId: newInvitationId, invitationStatus: 'PENDING' }
            : row,
        ),
      )
      setHistory((current) =>
        appendHistory(
          current,
          existing.ownerRecordId,
          historyEntry('invitation_resent', 'Invitation resent (mock)', adminName, sentAt),
        ),
      )
      ownerAudit(appendAudit, typeof actor === 'string' ? { name: actor, role: 'SUPER_ADMIN' } : actor, 'PHARMACY_OWNER_SETUP_INVITATION_RESENT', existing.ownerRecordId, existing.pharmacyId, {
        accountSetupMethod: OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION,
      })
      toast.success('Invitation resent (mock)')
    },
    [invitations, ownerRecords, appendAudit],
  )

  const revokeInvitation = useCallback(
    (invitationId, actor) => {
      const adminName = typeof actor === 'string' ? actor : actor.name
      const existing = invitations.find((inv) => inv.id === invitationId)
      if (!existing || !['PENDING', 'EXPIRED'].includes(resolveEffectiveInvitationStatus(existing))) {
        toast.error('This invitation cannot be revoked.')
        return
      }
      const owner = ownerRecords.find((row) => row.id === existing.ownerRecordId)
      if (owner?.accountStatus === 'ACTIVE') {
        toast.error('Cannot revoke invitation for an activated owner account.')
        return
      }
      const at = new Date().toISOString()
      setInvitations((current) =>
        current.map((inv) => (inv.id === invitationId ? { ...inv, status: 'REVOKED', revokedAt: at } : inv)),
      )
      setOwnerRecords((current) =>
        current.map((row) =>
          row.activeInvitationId === invitationId
            ? {
                ...row,
                accountStatus: 'NOT_CREATED',
                invitationStatus: 'REVOKED',
                activeInvitationId: null,
              }
            : row,
        ),
      )
      setHistory((current) =>
        appendHistory(
          current,
          existing.ownerRecordId,
          historyEntry('invitation_revoked', 'Invitation revoked', adminName, at),
        ),
      )
      ownerAudit(appendAudit, typeof actor === 'string' ? { name: actor, role: 'SUPER_ADMIN' } : actor, 'PHARMACY_OWNER_SETUP_INVITATION_REVOKED', existing.ownerRecordId, existing.pharmacyId, {
        accountSetupMethod: OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION,
      })
      toast.success('Invitation revoked (mock)')
    },
    [invitations, ownerRecords, appendAudit],
  )

  const replaceTempCredential = useCallback(
    (ownerId, actor) => {
      const owner = ownerRecords.find((row) => row.id === ownerId)
      if (!owner || owner.accountStatus === 'ACTIVE') {
        toast.error('Cannot replace credentials for an activated owner account.')
        return { ok: false }
      }
      if (owner.accountSetupMethod !== OWNER_SETUP_METHOD.TEMPORARY_PASSWORD) {
        toast.error('This owner was not created with a temporary password.')
        return { ok: false }
      }
      const activeCred = credentials.find((c) => c.id === owner.activeCredentialId)
      const effective = resolveEffectiveCredentialStatus(activeCred)
      if (effective !== 'ACTIVE') {
        toast.error('No active temporary credential is eligible for replacement.')
        return { ok: false }
      }

      const at = new Date().toISOString()
      const newCredId = `cred_${owner.pharmacyId}_${Date.now()}`
      const tempPassword = generateMockTempPassword()
      const newCred = {
        id: newCredId,
        ownerRecordId: ownerId,
        pharmacyId: owner.pharmacyId,
        status: 'ACTIVE',
        issuedAt: at,
        expiresAt: credentialExpiryFrom(at),
        issuedBy: actor.name,
        mustChangePassword: true,
        replacedCredentialId: activeCred.id,
      }

      setCredentials((current) => [
        ...current.map((c) => (c.id === activeCred.id ? { ...c, status: 'REVOKED' } : c)),
        newCred,
      ])
      setOwnerRecords((current) =>
        current.map((row) =>
          row.id === ownerId ? { ...row, activeCredentialId: newCredId, mustChangePassword: true } : row,
        ),
      )
      setHistory((current) =>
        appendHistory(
          current,
          ownerId,
          historyEntry('temp_password_replaced', 'Temporary credential replaced (mock)', actor.name, at),
        ),
      )
      ownerAudit(appendAudit, actor, 'PHARMACY_OWNER_TEMP_PASSWORD_REPLACED', ownerId, owner.pharmacyId, {
        accountSetupMethod: OWNER_SETUP_METHOD.TEMPORARY_PASSWORD,
      })
      toast.success('New temporary password generated (mock)')
      return { ok: true, tempPassword }
    },
    [ownerRecords, credentials, appendAudit],
  )

  const revokeTempCredential = useCallback(
    (ownerId, actor) => {
      const owner = ownerRecords.find((row) => row.id === ownerId)
      if (!owner || owner.accountStatus === 'ACTIVE') {
        toast.error('Cannot revoke credentials for an activated owner account.')
        return
      }
      const activeCred = credentials.find((c) => c.id === owner.activeCredentialId)
      const effective = resolveEffectiveCredentialStatus(activeCred)
      if (effective !== 'ACTIVE') {
        toast.error('No active temporary credential can be revoked.')
        return
      }
      const at = new Date().toISOString()
      setCredentials((current) =>
        current.map((c) => (c.id === activeCred.id ? { ...c, status: 'REVOKED', revokedAt: at } : c)),
      )
      setOwnerRecords((current) =>
        current.map((row) =>
          row.id === ownerId
            ? {
                ...row,
                accountStatus: 'NOT_CREATED',
                activeCredentialId: null,
                mustChangePassword: false,
              }
            : row,
        ),
      )
      setHistory((current) =>
        appendHistory(
          current,
          ownerId,
          historyEntry('temp_password_revoked', 'Temporary credential revoked', actor.name, at),
        ),
      )
      ownerAudit(appendAudit, actor, 'PHARMACY_OWNER_TEMP_PASSWORD_REVOKED', ownerId, owner.pharmacyId, {
        accountSetupMethod: OWNER_SETUP_METHOD.TEMPORARY_PASSWORD,
      })
      toast.success('Temporary credential revoked (mock)')
    },
    [ownerRecords, credentials, appendAudit],
  )

  const deactivateOwnerAccount = useCallback((ownerId, reason, adminName) => {
    const at = new Date().toISOString()
    setOwnerRecords((current) =>
      current.map((row) =>
        row.id === ownerId
          ? {
              ...row,
              accountStatus: 'INACTIVE',
              deactivation: { reason, at, by: adminName },
            }
          : row,
      ),
    )
    setHistory((current) =>
      appendHistory(current, ownerId, historyEntry('account_deactivated', reason, adminName, at)),
    )
    toast.success('Owner account deactivated (mock)')
  }, [])

  const reactivateOwnerAccount = useCallback(
    (ownerId, adminName) => {
      const owner = ownerRecords.find((row) => row.id === ownerId)
      const pharmacy = pharmacies.find((row) => row.id === owner?.pharmacyId)
      const check = canReactivateOwnerAccount(owner, pharmacy)
      if (!check.ok) {
        toast.error(check.reason)
        return
      }
      const at = new Date().toISOString()
      setOwnerRecords((current) =>
        current.map((row) =>
          row.id === ownerId ? { ...row, accountStatus: 'ACTIVE', deactivation: null } : row,
        ),
      )
      setHistory((current) =>
        appendHistory(current, ownerId, historyEntry('account_reactivated', 'Account reactivated', adminName, at)),
      )
      toast.success('Owner account reactivated (mock)')
    },
    [ownerRecords, pharmacies],
  )

  const value = useMemo(
    () => ({
      loadState,
      pharmacies,
      ownerRecords,
      invitations,
      credentials,
      history,
      ensureLoaded,
      getOwnerById,
      getPharmacyById,
      getInvitationById,
      getCredentialById,
      getCredentialsForOwner,
      getHistoryForOwner,
      createOwnerAccount,
      createInvitation,
      resendInvitation,
      revokeInvitation,
      replaceTempCredential,
      revokeTempCredential,
      deactivateOwnerAccount,
      reactivateOwnerAccount,
      resolveEffectiveInvitationStatus,
      resolveEffectiveCredentialStatus,
      invitationTtlMs: OWNER_INVITATION_TTL_MS,
    }),
    [
      loadState,
      pharmacies,
      ownerRecords,
      invitations,
      credentials,
      history,
      ensureLoaded,
      getOwnerById,
      getPharmacyById,
      getInvitationById,
      getCredentialById,
      getCredentialsForOwner,
      getHistoryForOwner,
      createOwnerAccount,
      createInvitation,
      resendInvitation,
      revokeInvitation,
      replaceTempCredential,
      revokeTempCredential,
      deactivateOwnerAccount,
      reactivateOwnerAccount,
    ],
  )

  return <PharmacyOwnersContext.Provider value={value}>{children}</PharmacyOwnersContext.Provider>
}

export function usePharmacyOwners() {
  const context = useContext(PharmacyOwnersContext)
  if (!context) throw new Error('usePharmacyOwners must be used within PharmacyOwnersProvider')
  return context
}
