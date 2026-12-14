import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { AUDIT_CATEGORY } from '../../../constants/auditLogs'
import { adminApi } from '../../../services/adminApi'
import { mapSupportTicketFromApi } from '../utils/adminMappers'
import { createAuditEntry } from '../utils/auditLogger'
import {
  SUPPORT_TICKET_AUDIT_ACTIONS,
  buildSupportAuditMetadata,
  createTicketActivityEntry,
  formatAssigneeLabel,
  formatPriorityLabel,
  formatStatusLabel,
} from '../utils/supportTicketAudit'
import { canPerformSupportAction } from '../utils/supportTicketPermissions'

const SupportTicketsContext = createContext(null)

function pushStatusHistory(ticket, status, actorName, note = '') {
  return [{ at: new Date().toISOString(), status, actor: actorName, note }, ...(ticket.statusHistory ?? [])]
}

function withActivities(ticket, activityEntries, patch) {
  const entries = Array.isArray(activityEntries) ? activityEntries : [activityEntries]
  return {
    ...ticket,
    ...patch,
    activityLog: [...entries, ...(ticket.activityLog ?? [])],
    updatedAt: new Date().toISOString(),
  }
}

export function SupportTicketsProvider({ children, appendAudit }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [tickets, setTickets] = useState([])

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    adminApi
      .listSupportTickets({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
      .then((result) => {
        setTickets((result.data.tickets || []).map((ticket) => mapSupportTicketFromApi(ticket)))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Failed to load tickets.' }))
  }, [loadState.status])

  const getTicketById = useCallback((id) => tickets.find((t) => t.id === id) ?? null, [tickets])

  const hydrateTicket = useCallback(async (ticketId) => {
    const result = await adminApi.getSupportTicket(ticketId)
    const mapped = mapSupportTicketFromApi(result.ticket, result.messages || [])
    setTickets((current) => {
      const exists = current.some((row) => row.id === mapped.id)
      if (!exists) return [mapped, ...current]
      return current.map((row) => (row.id === mapped.id ? { ...row, ...mapped } : row))
    })
    return mapped
  }, [])

  const ensureTicketDetail = useCallback(
    (ticketId) => {
      if (!ticketId) return
      hydrateTicket(ticketId).catch(() => {})
    },
    [hydrateTicket],
  )

  const updateTicket = useCallback((ticketId, updater) => {
    setTickets((current) => current.map((t) => (t.id === ticketId ? updater(t) : t)))
  }, [])

  const recordAudit = useCallback(
    (actor, action, ticketId, metadata) => {
      appendAudit?.(
        createAuditEntry({
          actor,
          action,
          category: AUDIT_CATEGORY.SUPPORT_MANAGEMENT,
          targetEntity: 'SupportTicket',
          targetId: ticketId,
          metadata: buildSupportAuditMetadata(ticketId, metadata),
        }),
      )
    },
    [appendAudit],
  )

  const assignTicket = useCallback(
    async ({ ticketId, toAdminId, actor, note, adminDirectory }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'assign', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      const target = adminDirectory.find((a) => a.id === toAdminId)
      if (!target || target.accountStatus !== 'ACTIVE') {
        toast.error('Invalid assignee.')
        return { ok: false }
      }

      try {
        await adminApi.assignSupportTicket(ticketId, { assigneeId: toAdminId })
      } catch (error) {
        toast.error(error.message ?? 'Unable to assign ticket')
        return { ok: false }
      }

      const previousAssigneeId = ticket.assignedAdminId
      const auditAction = previousAssigneeId
        ? SUPPORT_TICKET_AUDIT_ACTIONS.REASSIGNED
        : SUPPORT_TICKET_AUDIT_ACTIONS.ASSIGNED
      const previousAssignee = formatAssigneeLabel(previousAssigneeId, adminDirectory)
      const newAssignee = formatAssigneeLabel(toAdminId, adminDirectory)
      const previousStatus = ticket.status
      const nextStatus = ticket.status === 'OPEN' ? 'ASSIGNED' : ticket.status

      const activity = createTicketActivityEntry(auditAction, actor, {
        previousValue: previousAssignee,
        newValue: newAssignee,
        description: previousAssigneeId ? 'Assignee updated' : 'Ticket assigned',
        metadata: { note: note ?? '' },
      })

      updateTicket(ticketId, (current) =>
        withActivities(current, activity, {
            assignedAdminId: toAdminId,
            status: nextStatus,
            assignmentHistory: [
              {
                at: activity.at,
                from: previousAssigneeId,
                to: toAdminId,
                actor: actor.name,
                note: note ?? '',
              },
              ...current.assignmentHistory,
            ],
            statusHistory:
              nextStatus !== previousStatus
                ? pushStatusHistory(current, nextStatus, actor.name, note)
                : current.statusHistory,
        }),
      )

      recordAudit(actor, auditAction, ticketId, {
        previousAssigneeId,
        newAssigneeId: toAdminId,
        previousAssigneeName: previousAssignee,
        newAssigneeName: newAssignee,
        note: note ?? '',
      })
      if (nextStatus !== previousStatus) {
        recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.STATUS_CHANGED, ticketId, {
          previousStatus,
          newStatus: nextStatus,
        })
      }
      toast.success(previousAssigneeId ? 'Ticket reassigned' : 'Ticket assigned')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const addPublicReply = useCallback(
    async ({ ticketId, body, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'reply', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      try {
        await adminApi.addSupportTicketMessage(ticketId, { message: body })
      } catch (error) {
        toast.error(error.message ?? 'Unable to send reply')
        return { ok: false }
      }
      const messageId = `msg_${Date.now()}`
      const activity = createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.REPLY_SENT, actor, {
        description: 'Public reply sent to requester',
        metadata: { messageId, replyLength: body.length },
      })

      updateTicket(ticketId, (current) =>
        withActivities(current, activity, {
          messages: [
            ...current.messages,
            { id: messageId, type: 'ADMIN_PUBLIC', body, at: activity.at, author: actor.name },
          ],
        }),
      )
      recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.REPLY_SENT, ticketId, {
        messageId,
        channel: 'ADMIN_PUBLIC',
      })
      toast.success('Reply sent')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const addInternalNote = useCallback(
    async ({ ticketId, text, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'internalNote', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      try {
        await adminApi.addSupportTicketNote(ticketId, { message: text })
      } catch (error) {
        toast.error(error.message ?? 'Unable to save note')
        return { ok: false }
      }
      updateTicket(ticketId, (current) => ({
        ...current,
        updatedAt: new Date().toISOString(),
        internalNotes: [
          ...current.internalNotes,
          { id: `note_${Date.now()}`, text, author: { name: actor.name, role: actor.role }, at: new Date().toISOString() },
        ],
      }))
      toast.success('Internal note saved')
      return { ok: true }
    },
    [tickets, updateTicket],
  )

  const escalateTicket = useCallback(
    ({ ticketId, reason, priority, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'escalate', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      const previousStatus = ticket.status
      const previousPriority = ticket.priority
      const escalationId = `esc_${Date.now()}`
      const activity = createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.ESCALATED, actor, {
        previousValue: 'NOT_ESCALATED',
        newValue: 'ESCALATED',
        description: reason,
        metadata: { priority },
      })

      updateTicket(ticketId, (current) =>
        withActivities(current, activity, {
          status: 'ESCALATED',
          priority,
          escalationHistory: [
            { id: escalationId, reason, priority, at: activity.at, actor: actor.name, resolvedAt: null },
            ...current.escalationHistory,
          ],
          statusHistory: pushStatusHistory(current, 'ESCALATED', actor.name, reason),
        }),
      )

      recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.ESCALATED, ticketId, {
        previousEscalationStatus: 'NOT_ESCALATED',
        newEscalationStatus: 'ESCALATED',
        previousStatus,
        newStatus: 'ESCALATED',
        previousPriority,
        newPriority: priority,
        reason,
      })
      if (priority !== previousPriority) {
        recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.PRIORITY_CHANGED, ticketId, {
          previousPriority,
          newPriority: priority,
          context: 'escalation',
        })
      }
      toast.success('Ticket escalated (mock)')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const resolveTicket = useCallback(
    async ({ ticketId, summary, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'resolve', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      try {
        await adminApi.updateSupportTicketStatus(ticketId, { status: 'RESOLVED' })
      } catch (error) {
        toast.error(error.message ?? 'Unable to resolve ticket')
        return { ok: false }
      }
      const previousStatus = ticket.status
      const wasEscalated = previousStatus === 'ESCALATED'
      const activity = createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.STATUS_CHANGED, actor, {
        previousValue: formatStatusLabel(previousStatus),
        newValue: formatStatusLabel('RESOLVED'),
        description: summary,
      })
      const escalationActivity = wasEscalated
        ? createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.ESCALATION_RESOLVED, actor, {
            previousValue: 'ESCALATED',
            newValue: 'RESOLVED',
            description: 'Escalation cleared on resolution',
          })
        : null

      updateTicket(ticketId, (current) =>
        withActivities(current, escalationActivity ? [activity, escalationActivity] : activity, {
          status: 'RESOLVED',
          resolution: {
            summary,
            resolvedBy: { name: actor.name, role: actor.role },
            resolvedAt: activity.at,
          },
          escalationHistory: current.escalationHistory.map((entry) =>
            !entry.resolvedAt ? { ...entry, resolvedAt: activity.at } : entry,
          ),
          statusHistory: pushStatusHistory(current, 'RESOLVED', actor.name, summary),
        }),
      )

      recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.STATUS_CHANGED, ticketId, {
        previousStatus,
        newStatus: 'RESOLVED',
        summary,
      })
      if (wasEscalated) {
        recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.ESCALATION_RESOLVED, ticketId, {
          previousEscalationStatus: 'ESCALATED',
          newEscalationStatus: 'RESOLVED',
        })
      }
      toast.success('Ticket resolved')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const closeTicket = useCallback(
    async ({ ticketId, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'close', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      try {
        await adminApi.updateSupportTicketStatus(ticketId, { status: 'CLOSED' })
      } catch (error) {
        toast.error(error.message ?? 'Unable to close ticket')
        return { ok: false }
      }
      const previousStatus = ticket.status
      const activity = createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.CLOSED, actor, {
        previousValue: formatStatusLabel(previousStatus),
        newValue: formatStatusLabel('CLOSED'),
      })

      updateTicket(ticketId, (current) =>
        withActivities(current, activity, {
          status: 'CLOSED',
          statusHistory: pushStatusHistory(current, 'CLOSED', actor.name),
        }),
      )
      recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.CLOSED, ticketId, {
        previousStatus,
        newStatus: 'CLOSED',
      })
      toast.success('Ticket closed')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const reopenTicket = useCallback(
    ({ ticketId, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'reopen', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      const previousStatus = ticket.status
      const activity = createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.REOPENED, actor, {
        previousValue: formatStatusLabel(previousStatus),
        newValue: formatStatusLabel('OPEN'),
        description: 'Ticket reopened',
      })

      updateTicket(ticketId, (current) =>
        withActivities(current, activity, {
          status: 'OPEN',
          statusHistory: pushStatusHistory(current, 'OPEN', actor.name, 'Reopened'),
        }),
      )
      recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.REOPENED, ticketId, {
        previousStatus,
        newStatus: 'OPEN',
      })
      toast.success('Ticket reopened (mock)')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const setPriority = useCallback(
    async ({ ticketId, priority, actor }) => {
      const ticket = tickets.find((t) => t.id === ticketId)
      const permission = canPerformSupportAction(actor, 'setPriority', ticket)
      if (!permission.ok) {
        toast.error(permission.reason)
        return { ok: false }
      }
      if (ticket.priority === priority) return { ok: true }
      try {
        await adminApi.updateSupportTicketPriority(ticketId, { priority })
      } catch (error) {
        toast.error(error.message ?? 'Unable to update priority')
        return { ok: false }
      }
      const previousPriority = ticket.priority
      const activity = createTicketActivityEntry(SUPPORT_TICKET_AUDIT_ACTIONS.PRIORITY_CHANGED, actor, {
        previousValue: formatPriorityLabel(previousPriority),
        newValue: formatPriorityLabel(priority),
      })

      updateTicket(ticketId, (current) => withActivities(current, activity, { priority }))
      recordAudit(actor, SUPPORT_TICKET_AUDIT_ACTIONS.PRIORITY_CHANGED, ticketId, {
        previousPriority,
        newPriority: priority,
      })
      toast.success('Priority updated')
      return { ok: true }
    },
    [tickets, updateTicket, recordAudit],
  )

  const value = useMemo(
    () => ({
      loadState,
      tickets,
      ensureLoaded,
      ensureTicketDetail,
      getTicketById,
      assignTicket,
      addPublicReply,
      addInternalNote,
      escalateTicket,
      resolveTicket,
      closeTicket,
      reopenTicket,
      setPriority,
    }),
    [
      loadState,
      tickets,
      ensureLoaded,
      ensureTicketDetail,
      getTicketById,
      assignTicket,
      addPublicReply,
      addInternalNote,
      escalateTicket,
      resolveTicket,
      closeTicket,
      reopenTicket,
      setPriority,
    ],
  )

  return <SupportTicketsContext.Provider value={value}>{children}</SupportTicketsContext.Provider>
}

export function useSupportTickets() {
  const ctx = useContext(SupportTicketsContext)
  if (!ctx) throw new Error('useSupportTickets must be used within SupportTicketsProvider')
  return ctx
}
