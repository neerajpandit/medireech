import { OPS_ADMIN_INVITATION_TTL_MS } from '../../../constants/adminInvitations'
import { ROLES } from '../../../constants/roles'

export function invitationExpiryFrom(sentAt) {
  return new Date(new Date(sentAt).getTime() + OPS_ADMIN_INVITATION_TTL_MS).toISOString()
}

export function resolveEffectiveAdminInvitationStatus(invitation, now = new Date()) {
  if (!invitation) return 'NOT_SENT'
  if (invitation.status === 'ACCEPTED') return 'ACCEPTED'
  if (invitation.status === 'REVOKED') return 'REVOKED'
  if (invitation.status === 'PENDING' && new Date(invitation.expiresAt) < now) return 'EXPIRED'
  return invitation.status
}

export function getActiveInvitationForAdmin(admin, invitations) {
  if (!admin?.activeInvitationId) return null
  return invitations.find((inv) => inv.id === admin.activeInvitationId) ?? null
}

export function getInvitationsForAdmin(adminUserId, invitations) {
  return invitations
    .filter((inv) => inv.adminUserId === adminUserId)
    .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
}

export function getEffectiveInvitationStatusForAdmin(admin, invitations) {
  if (admin?.role !== ROLES.OPERATIONS_ADMIN) return null
  const active = getActiveInvitationForAdmin(admin, invitations)
  if (active) return resolveEffectiveAdminInvitationStatus(active)
  return admin?.invitationStatus ?? 'NOT_SENT'
}

export function canResendOpsAdminInvitation(admin, invitations) {
  if (admin?.role !== ROLES.OPERATIONS_ADMIN) return false
  if (admin.accountStatus === 'ACTIVE' && admin.invitationStatus === 'ACCEPTED') return false
  const status = getEffectiveInvitationStatusForAdmin(admin, invitations)
  return status === 'PENDING' || status === 'EXPIRED'
}

export function canRevokeOpsAdminInvitation(admin, invitations) {
  if (admin?.role !== ROLES.OPERATIONS_ADMIN) return false
  if (admin.accountStatus === 'ACTIVE' && admin.invitationStatus === 'ACCEPTED') return false
  const status = getEffectiveInvitationStatusForAdmin(admin, invitations)
  return status === 'PENDING' || status === 'EXPIRED'
}

export function getLastInvitationAction(admin, invitations) {
  const rows = getInvitationsForAdmin(admin?.id, invitations)
  for (const inv of rows) {
    const entry = inv.history?.[0]
    if (entry) {
      return { ...entry, invitationId: inv.id }
    }
  }
  return null
}
