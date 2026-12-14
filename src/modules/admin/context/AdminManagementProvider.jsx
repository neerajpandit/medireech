import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { OPS_ADMIN_INVITATION_TTL_MS } from '../../../constants/adminInvitations'
import { ROLES } from '../../../constants/roles'
import { adminApi } from '../../../services/adminApi'
import { mapAuditLogFromApi } from '../utils/adminMappers'
import {
  canResendOpsAdminInvitation,
  canRevokeOpsAdminInvitation,
  getActiveInvitationForAdmin,
  getInvitationsForAdmin,
  invitationExpiryFrom,
  resolveEffectiveAdminInvitationStatus,
} from '../utils/adminInvitationQueries'
import { createAuditEntry } from '../utils/auditLogger'

const AdminManagementContext = createContext(null)

function prependHistoryEntry(history, entry) {
  return [entry, ...(history ?? [])]
}

export function AdminManagementProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [adminUsers, setAdminUsers] = useState([])
  const [invitations, setInvitations] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [invitationActionBusy, setInvitationActionBusy] = useState(null)

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    Promise.all([
      adminApi.listOperationsAdmins({ limit: 100 }),
      adminApi.listAuditLogs({ limit: 100 }),
    ])
      .then(([adminsResult, logsResult]) => {
        setAdminUsers(
          (adminsResult.data.admins || []).map((admin) => ({
            id: String(admin.id),
            adminId: String(admin.id),
            fullName: admin.fullName,
            email: admin.email,
            mobile: null,
            role: ROLES.OPERATIONS_ADMIN,
            accountStatus: admin.accountStatus,
            invitationStatus: 'ACCEPTED',
            activeInvitationId: null,
            createdAt: admin.createdAt,
            lastLoginAt: admin.lastLoginAt,
            notes: '',
            operationsPermissions: admin.operationsPermissions || [],
          })),
        )
        setInvitations([])
        setAuditLogs((logsResult.data.auditLogs || []).map(mapAuditLogFromApi))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Failed to load admin data.' }))
  }, [loadState.status])

  const getAdminById = useCallback((id) => adminUsers.find((a) => a.id === id) ?? null, [adminUsers])
  const getAuditById = useCallback((id) => auditLogs.find((l) => l.id === id) ?? null, [auditLogs])

  const ensureAuditDetail = useCallback(
    (logId) => {
      if (!logId || auditLogs.some((row) => row.id === logId)) return
      adminApi
        .getAuditLog(logId)
        .then((result) => {
          const mapped = mapAuditLogFromApi(result.auditLog)
          if (!mapped) return
          setAuditLogs((current) => (current.some((row) => row.id === mapped.id) ? current : [mapped, ...current]))
        })
        .catch(() => {})
    },
    [auditLogs],
  )

  const getInvitationById = useCallback(
    (invitationId) => invitations.find((inv) => inv.id === invitationId) ?? null,
    [invitations],
  )

  const appendAuditLog = useCallback((entry) => {
    setAuditLogs((current) => [entry, ...current])
  }, [])

  const createOpsAdminInvitation = useCallback(
    async ({ fullName, email, username, password }) => {
      if (invitationActionBusy) return { ok: false }
      setInvitationActionBusy('create')
      try {
        const result = await adminApi.createOperationsAdmin({
          fullName,
          email,
          username,
          password,
        })
        const admin = result.admin
        const user = {
          id: String(admin.id),
          adminId: String(admin.id),
          fullName: admin.fullName,
          email: admin.email,
          mobile: null,
          role: ROLES.OPERATIONS_ADMIN,
          accountStatus: admin.accountStatus,
          invitationStatus: 'ACCEPTED',
          activeInvitationId: null,
          createdAt: admin.createdAt,
          lastLoginAt: admin.lastLoginAt,
          notes: '',
          operationsPermissions: admin.operationsPermissions || [],
        }
        setAdminUsers((current) => [...current, user])
        toast.success('Operations Admin created')
        return { ok: true, adminUserId: user.id }
      } catch (error) {
        toast.error(error.message ?? 'Unable to create Operations Admin')
        return { ok: false }
      } finally {
        setInvitationActionBusy(null)
      }
    },
    [invitationActionBusy],
  )

  const resendOperationsAdminInvitation = useCallback(
    (adminUserId, actor) => {
      if (invitationActionBusy) return { ok: false }
      const admin = adminUsers.find((a) => a.id === adminUserId)
      if (!admin || admin.role !== ROLES.OPERATIONS_ADMIN) {
        toast.error('Invalid admin account.')
        return { ok: false }
      }
      if (!canResendOpsAdminInvitation(admin, invitations)) {
        toast.error('This invitation cannot be resent.')
        return { ok: false }
      }

      const existing = getActiveInvitationForAdmin(admin, invitations)
      if (!existing) {
        toast.error('No active invitation found.')
        return { ok: false }
      }

      setInvitationActionBusy(adminUserId)
      const sentAt = new Date().toISOString()
      const newInvitationId = `inv_${adminUserId}_${Date.now()}`
      const invalidatedEntry = { at: sentAt, action: 'INVALIDATED', actor: actor.name }

      const replacement = {
        id: newInvitationId,
        adminUserId,
        email: admin.email,
        status: 'PENDING',
        sentAt,
        expiresAt: invitationExpiryFrom(sentAt),
        acceptedAt: null,
        createdBy: actor.name,
        lastResentAt: sentAt,
        revokedAt: null,
        history: [
          { at: sentAt, action: 'RESENT', actor: actor.name },
          { at: sentAt, action: 'CREATED', actor: actor.name },
        ],
      }

      setInvitations((current) => [
        replacement,
        ...current.map((inv) =>
          inv.id === existing.id
            ? {
                ...inv,
                status: 'REVOKED',
                revokedAt: sentAt,
                history: prependHistoryEntry(inv.history, invalidatedEntry),
              }
            : inv,
        ),
      ])
      setAdminUsers((current) =>
        current.map((row) =>
          row.id === adminUserId
            ? { ...row, activeInvitationId: newInvitationId, invitationStatus: 'PENDING', accountStatus: 'INVITED' }
            : row,
        ),
      )
      appendAuditLog(
        createAuditEntry({
          actor,
          action: 'OPS_ADMIN_INVITATION_RESENT',
          category: 'ADMIN_MANAGEMENT',
          targetEntity: 'AdminUser',
          targetId: adminUserId,
          metadata: { previousInvitationId: existing.id, newInvitationId },
        }),
      )
      setInvitationActionBusy(null)
      toast.success('Invitation resent (mock)')
      return { ok: true, invitationId: newInvitationId }
    },
    [adminUsers, invitations, appendAuditLog, invitationActionBusy],
  )

  const revokeOperationsAdminInvitation = useCallback(
    (adminUserId, actor) => {
      if (invitationActionBusy) return { ok: false }
      const admin = adminUsers.find((a) => a.id === adminUserId)
      if (!admin || admin.role !== ROLES.OPERATIONS_ADMIN) {
        toast.error('Invalid admin account.')
        return { ok: false }
      }
      if (!canRevokeOpsAdminInvitation(admin, invitations)) {
        toast.error('This invitation cannot be revoked.')
        return { ok: false }
      }

      const existing = getActiveInvitationForAdmin(admin, invitations)
      if (!existing) {
        toast.error('No active invitation found.')
        return { ok: false }
      }

      setInvitationActionBusy(adminUserId)
      const at = new Date().toISOString()
      const revokedEntry = { at, action: 'REVOKED', actor: actor.name }

      setInvitations((current) =>
        current.map((inv) =>
          inv.id === existing.id
            ? {
                ...inv,
                status: 'REVOKED',
                revokedAt: at,
                history: prependHistoryEntry(inv.history, revokedEntry),
              }
            : inv,
        ),
      )
      setAdminUsers((current) =>
        current.map((row) =>
          row.id === adminUserId ? { ...row, invitationStatus: 'REVOKED', accountStatus: 'INVITED' } : row,
        ),
      )
      appendAuditLog(
        createAuditEntry({
          actor,
          action: 'OPS_ADMIN_INVITATION_REVOKED',
          category: 'ADMIN_MANAGEMENT',
          targetEntity: 'AdminUser',
          targetId: adminUserId,
          metadata: { invitationId: existing.id },
        }),
      )
      setInvitationActionBusy(null)
      toast.success('Invitation revoked (mock)')
      return { ok: true }
    },
    [adminUsers, invitations, appendAuditLog, invitationActionBusy],
  )

  const setAdminAccountStatus = useCallback(async (adminUserId, status) => {
    const target = adminUsers.find((a) => a.id === adminUserId)
    if (!target || target.role === ROLES.SUPER_ADMIN) return { ok: false }
    try {
      const accountStatus = status === 'INACTIVE' ? 'BLOCKED' : status
      await adminApi.updateOperationsAdminStatus(adminUserId, {
        accountStatus,
        reason: 'Updated by Super Admin',
      })
      setAdminUsers((current) =>
        current.map((admin) => (admin.id === adminUserId ? { ...admin, accountStatus: status } : admin)),
      )
      toast.success(`Account marked ${status.toLowerCase()}`)
      return { ok: true }
    } catch (error) {
      toast.error(error.message ?? 'Unable to update admin status')
      return { ok: false }
    }
  }, [adminUsers])

  const value = useMemo(
    () => ({
      loadState,
      adminUsers,
      invitations,
      auditLogs,
      invitationActionBusy,
      ensureLoaded,
      getAdminById,
      getAuditById,
      ensureAuditDetail,
      getInvitationById,
      getInvitationsForAdmin: (adminUserId) => getInvitationsForAdmin(adminUserId, invitations),
      appendAuditLog,
      createOpsAdminInvitation,
      resendOperationsAdminInvitation,
      revokeOperationsAdminInvitation,
      setAdminAccountStatus,
      resolveEffectiveAdminInvitationStatus,
      invitationTtlMs: OPS_ADMIN_INVITATION_TTL_MS,
    }),
    [
      loadState,
      adminUsers,
      invitations,
      auditLogs,
      invitationActionBusy,
      ensureLoaded,
      getAdminById,
      getAuditById,
      ensureAuditDetail,
      getInvitationById,
      appendAuditLog,
      createOpsAdminInvitation,
      resendOperationsAdminInvitation,
      revokeOperationsAdminInvitation,
      setAdminAccountStatus,
    ],
  )

  return <AdminManagementContext.Provider value={value}>{children}</AdminManagementContext.Provider>
}

export function useAdminManagement() {
  const ctx = useContext(AdminManagementContext)
  if (!ctx) throw new Error('useAdminManagement must be used within AdminManagementProvider')
  return ctx
}
