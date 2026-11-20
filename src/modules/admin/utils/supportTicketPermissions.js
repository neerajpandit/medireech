import { ROLES } from '../../../constants/roles'

const SUPER_ADMIN_ONLY = new Set(['close', 'reopen', 'setPriority'])

export function canPerformSupportAction(actor, action, ticket) {
  if (!actor?.role) return { ok: false, reason: 'Not authenticated.' }
  if (SUPER_ADMIN_ONLY.has(action) && actor.role !== ROLES.SUPER_ADMIN) {
    return { ok: false, reason: 'Super Admin permission required.' }
  }
  if (!ticket) return { ok: false, reason: 'Ticket not found.' }
  if (['assign', 'reply', 'internalNote', 'escalate', 'resolve'].includes(action)) {
    if (![ROLES.SUPER_ADMIN, ROLES.OPERATIONS_ADMIN].includes(actor.role)) {
      return { ok: false, reason: 'Admin permission required.' }
    }
  }
  if (['close', 'reopen'].includes(action) && ticket.status === 'CLOSED' && action === 'close') {
    return { ok: false, reason: 'Ticket is already closed.' }
  }
  return { ok: true }
}
