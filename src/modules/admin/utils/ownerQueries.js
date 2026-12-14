import { OWNER_INVITATION_TTL_MS } from '../../../constants/pharmacyOwners'

export function isPharmacyEligibleForOwnerInvitation(pharmacy) {
  if (!pharmacy) return false
  if (pharmacy.verificationStatus !== 'ACTIVE') return false
  if (pharmacy.suspensionStatus === 'SUSPENDED' || pharmacy.verificationStatus === 'SUSPENDED') return false
  return true
}

export function hasActivePrimaryOwner(ownerRecord) {
  return ownerRecord?.accountStatus === 'ACTIVE' || ownerRecord?.accountStatus === 'INACTIVE'
}

export function hasOutstandingInvitation(ownerRecord, invitations) {
  const inv = invitations.find((item) => item.id === ownerRecord?.activeInvitationId)
  if (!inv) return false
  return resolveEffectiveInvitationStatus(inv) === 'PENDING'
}

export function hasOutstandingTempCredential(ownerRecord, credentials = []) {
  const cred = credentials.find((item) => item.id === ownerRecord?.activeCredentialId)
  return cred?.status === 'ACTIVE'
}

export function resolveEffectiveCredentialStatus(credential, now = new Date()) {
  if (!credential) return null
  if (credential.status === 'ACTIVE' && new Date(credential.expiresAt) < now) return 'EXPIRED'
  return credential.status
}

export function canCreateInvitation(pharmacy, ownerRecord, invitations, credentials = []) {
  if (!isPharmacyEligibleForOwnerInvitation(pharmacy)) {
    return { ok: false, reason: 'Pharmacy is not eligible (must be active and not suspended).' }
  }
  if (ownerRecord?.accountStatus === 'ACTIVE') {
    return { ok: false, reason: 'This pharmacy already has an active primary owner.' }
  }
  if (hasOutstandingInvitation(ownerRecord, invitations)) {
    return { ok: false, reason: 'An outstanding invitation is already pending.' }
  }
  if (hasOutstandingTempCredential(ownerRecord, credentials)) {
    return { ok: false, reason: 'An active temporary credential is already issued.' }
  }
  if (ownerRecord?.accountStatus === 'INVITED' && ownerRecord?.invitationStatus === 'PENDING') {
    return { ok: false, reason: 'Invitation is already pending.' }
  }
  return { ok: true }
}

export function resolveEffectiveInvitationStatus(invitation, now = new Date()) {
  if (!invitation) return 'NOT_SENT'
  if (invitation.status === 'PENDING' && new Date(invitation.expiresAt) < now) return 'EXPIRED'
  return invitation.status
}

export function buildOwnerDirectoryRows(pharmacies, ownerRecords, invitations, now = new Date()) {
  const recordByPharmacy = Object.fromEntries(ownerRecords.map((record) => [record.pharmacyId, record]))
  const invById = Object.fromEntries(invitations.map((inv) => [inv.id, inv]))

  return pharmacies
    .filter((pharmacy) => pharmacy.verificationStatus === 'ACTIVE' || pharmacy.suspensionStatus === 'SUSPENDED')
    .map((pharmacy) => {
      const owner = recordByPharmacy[pharmacy.id] ?? {
        id: `own_${pharmacy.id}`,
        pharmacyId: pharmacy.id,
        fullName: pharmacy.owner.fullName,
        email: pharmacy.owner.email,
        mobile: pharmacy.owner.mobile,
        role: 'PHARMACY_OWNER',
        accountStatus: 'NOT_CREATED',
        invitationStatus: 'NOT_SENT',
        activeInvitationId: null,
        createdAt: null,
      }
      const invitation = owner.activeInvitationId ? invById[owner.activeInvitationId] : null
      const invitationStatus = invitation
        ? resolveEffectiveInvitationStatus(invitation, now)
        : owner.invitationStatus

      return {
        owner,
        pharmacy,
        invitation,
        invitationStatus,
        eligible: isPharmacyEligibleForOwnerInvitation(pharmacy),
      }
    })
}

export function calculateOwnerKpis(pharmacies, ownerRecords, invitations, now = new Date()) {
  const eligiblePharmacies = pharmacies.filter(isPharmacyEligibleForOwnerInvitation)
  const activeOwners = ownerRecords.filter((record) => record.accountStatus === 'ACTIVE').length

  let invitationsSent = 0
  let invitationExpired = 0
  invitations.forEach((inv) => {
    const effective = resolveEffectiveInvitationStatus(inv, now)
    if (effective === 'PENDING') invitationsSent += 1
    if (effective === 'EXPIRED') invitationExpired += 1
  })

  const ownerSetupPending = eligiblePharmacies.filter((pharmacy) => {
    const record = ownerRecords.find((row) => row.pharmacyId === pharmacy.id)
    if (!record) return true
    if (record.accountStatus === 'ACTIVE') return false
    if (record.accountStatus === 'INVITED' && record.invitationStatus === 'PENDING') return false
    const inv = invitations.find((item) => item.id === record.activeInvitationId)
    if (inv && resolveEffectiveInvitationStatus(inv, now) === 'PENDING') return false
    return record.accountStatus !== 'ACTIVE'
  }).length

  return {
    approvedPharmacies: eligiblePharmacies.length,
    ownerSetupPending,
    invitationsSent,
    activeOwners,
    invitationExpired,
  }
}

export function filterOwnerDirectory(rows, filters) {
  const query = filters.search.trim().toLowerCase()
  return rows.filter(({ owner, pharmacy, invitationStatus }) => {
    if (filters.status === 'setup_pending') {
      if (owner.accountStatus === 'ACTIVE') return false
      if (invitationStatus === 'PENDING') return false
      if (!isPharmacyEligibleForOwnerInvitation(pharmacy)) return false
    }
    if (filters.status === 'invitation_pending' && invitationStatus !== 'PENDING') return false
    if (filters.status === 'invitation_expired' && invitationStatus !== 'EXPIRED') return false
    if (filters.status === 'active_owners' && owner.accountStatus !== 'ACTIVE') return false
    if (filters.status === 'inactive_owners' && owner.accountStatus !== 'INACTIVE') return false

    if (!query) return true
    const haystack = [
      pharmacy.pharmacy.name,
      pharmacy.registrationId,
      owner.fullName,
      owner.email,
      owner.mobile,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortOwnerDirectory(rows, sortKey, direction = 'desc') {
  const copy = [...rows]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((left, right) => {
    if (sortKey === 'createdAt') {
      const leftDate = left.owner.createdAt ?? left.pharmacy.approvedAt
      const rightDate = right.owner.createdAt ?? right.pharmacy.approvedAt
      return (new Date(leftDate) - new Date(rightDate)) * factor
    }
    if (sortKey === 'name') {
      return left.pharmacy.pharmacy.name.localeCompare(right.pharmacy.pharmacy.name) * factor
    }
    return 0
  })
  return copy
}

export function paginateOwnerRows(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return { page: safePage, pageCount, rows: rows.slice(start, start + pageSize) }
}

export function invitationExpiryFrom(sentAt) {
  return new Date(new Date(sentAt).getTime() + OWNER_INVITATION_TTL_MS).toISOString()
}

export function isEmailUsedByActiveOwner(email, ownerRecords, excludeOwnerId) {
  const normalized = email.trim().toLowerCase()
  return ownerRecords.some(
    (record) =>
      record.id !== excludeOwnerId &&
      record.email.toLowerCase() === normalized &&
      ['ACTIVE', 'INVITED', 'INACTIVE'].includes(record.accountStatus),
  )
}
