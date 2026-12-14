import { TICKET_PRIORITY_LABELS, TICKET_STATUS_LABELS } from '../../../constants/supportTickets'

export const SUPPORT_TICKET_AUDIT_ACTIONS = {
  CREATED: 'SUPPORT_TICKET_CREATED',
  ASSIGNED: 'SUPPORT_TICKET_ASSIGNED',
  REASSIGNED: 'SUPPORT_TICKET_REASSIGNED',
  REPLY_SENT: 'SUPPORT_TICKET_REPLY_SENT',
  STATUS_CHANGED: 'SUPPORT_TICKET_STATUS_CHANGED',
  ESCALATED: 'SUPPORT_TICKET_ESCALATED',
  ESCALATION_RESOLVED: 'SUPPORT_TICKET_ESCALATION_RESOLVED',
  PRIORITY_CHANGED: 'SUPPORT_TICKET_PRIORITY_CHANGED',
  CLOSED: 'SUPPORT_TICKET_CLOSED',
  REOPENED: 'SUPPORT_TICKET_REOPENED',
}

export const SUPPORT_ACTIVITY_LABELS = {
  SUPPORT_TICKET_CREATED: 'Ticket created',
  SUPPORT_TICKET_ASSIGNED: 'Ticket assigned',
  SUPPORT_TICKET_REASSIGNED: 'Ticket reassigned',
  SUPPORT_TICKET_REPLY_SENT: 'Public reply sent',
  SUPPORT_TICKET_STATUS_CHANGED: 'Status updated',
  SUPPORT_TICKET_ESCALATED: 'Ticket escalated',
  SUPPORT_TICKET_ESCALATION_RESOLVED: 'Escalation resolved',
  SUPPORT_TICKET_PRIORITY_CHANGED: 'Priority updated',
  SUPPORT_TICKET_CLOSED: 'Ticket closed',
  SUPPORT_TICKET_REOPENED: 'Ticket reopened',
}

export function formatAssigneeLabel(adminId, adminDirectory) {
  if (!adminId) return 'Unassigned'
  return adminDirectory?.find((row) => row.id === adminId)?.fullName ?? adminId
}

export function formatStatusLabel(status) {
  return TICKET_STATUS_LABELS[status] ?? status
}

export function formatPriorityLabel(priority) {
  return TICKET_PRIORITY_LABELS[priority] ?? priority
}

export function createTicketActivityEntry(action, actor, fields = {}) {
  return {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    action,
    at: new Date().toISOString(),
    actorId: actor.id ?? actor.email ?? 'unknown',
    actorName: actor.name ?? 'Admin',
    actorRole: actor.role,
    previousValue: fields.previousValue ?? null,
    newValue: fields.newValue ?? null,
    description: fields.description ?? SUPPORT_ACTIVITY_LABELS[action] ?? action,
    metadata: fields.metadata ?? {},
  }
}

export function buildSupportAuditMetadata(ticketId, fields = {}) {
  return {
    ticketId,
    ticketReference: ticketId,
    ...fields,
  }
}
