import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Select } from '../../../components/ui/Select'
import { ROLES } from '../../../constants/roles'
import {
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
} from '../../../constants/supportTickets'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import {
  AssignTicketModal,
  EscalateTicketModal,
  InternalNoteModal,
  ReplyTicketModal,
  ResolveTicketModal,
} from '../components/support/SupportTicketModals'
import { TicketPriorityBadge } from '../components/support/TicketPriorityBadge'
import { TicketStatusBadge } from '../components/support/TicketStatusBadge'
import { useAdminManagement } from '../context/AdminManagementProvider'
import { useSupportTickets } from '../context/SupportTicketsProvider'
import { TicketActivityTimeline } from '../components/support/TicketActivityTimeline'
import { adminNameById } from '../utils/supportTicketQueries'
import { canPerformSupportAction } from '../utils/supportTicketPermissions'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

const TERMINAL_STATUSES = new Set(['RESOLVED', 'CLOSED'])

export function SupportTicketDetailsPage() {
  const { ticketId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const actor = { id: user?.id, name: user?.name ?? 'Admin', role: user?.role }

  const {
    ensureLoaded,
    ensureTicketDetail,
    loadState,
    getTicketById,
    assignTicket,
    addPublicReply,
    addInternalNote,
    escalateTicket,
    resolveTicket,
    closeTicket,
    reopenTicket,
    setPriority,
  } = useSupportTickets()
  const { adminUsers, ensureLoaded: loadAdmins } = useAdminManagement()

  const [assignOpen, setAssignOpen] = useState(false)
  const [replyOpen, setReplyOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [escalateOpen, setEscalateOpen] = useState(false)
  const [resolveOpen, setResolveOpen] = useState(false)

  useEffect(() => {
    ensureLoaded()
    loadAdmins()
  }, [ensureLoaded, loadAdmins])

  useEffect(() => {
    if (ticketId) ensureTicketDetail(ticketId)
  }, [ticketId, ensureTicketDetail])

  const ticket = getTicketById(ticketId)

  const assigneeOptions = useMemo(
    () =>
      adminUsers
        .filter((a) => a.accountStatus === 'ACTIVE' && a.role !== ROLES.SUPER_ADMIN)
        .map((a) => ({ value: a.id, label: `${a.fullName} (${a.adminId})` })),
    [adminUsers],
  )

  if (loadState.status === 'success' && !ticket) {
    return <Navigate to={routePaths.admin.support} replace />
  }

  if (!ticket) return null

  const isTerminal = TERMINAL_STATUSES.has(ticket.status)
  const canMutate = !isTerminal || ticket.status === 'RESOLVED'
  const activityEntries = ticket.activityLog ?? []
  const canAssign = canPerformSupportAction(actor, 'assign', ticket).ok
  const canReply = canPerformSupportAction(actor, 'reply', ticket).ok
  const canEscalate = canPerformSupportAction(actor, 'escalate', ticket).ok
  const canResolve = canPerformSupportAction(actor, 'resolve', ticket).ok
  const canClose = canPerformSupportAction(actor, 'close', ticket).ok
  const canReopen = canPerformSupportAction(actor, 'reopen', ticket).ok

  return (
    <div className="space-y-6">
      <PageHeader
        title={ticket.id}
        description={ticket.subject}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.support}>
            Back to directory
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center gap-3">
        <TicketStatusBadge status={ticket.status} />
        <TicketPriorityBadge priority={ticket.priority} />
        <span className="text-sm text-muted">{TICKET_CATEGORY_LABELS[ticket.category]}</span>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Overview">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Ticket ID" value={ticket.id} />
            <Field label="Subject" value={ticket.subject} />
            <Field label="Category" value={TICKET_CATEGORY_LABELS[ticket.category]} />
            <Field label="Status" value={TICKET_STATUS_LABELS[ticket.status]} />
            <Field label="Priority" value={TICKET_PRIORITY_LABELS[ticket.priority]} />
            <Field label="Assigned admin" value={adminNameById(adminUsers, ticket.assignedAdminId)} />
            <Field label="Created" value={formatDateTime(ticket.createdAt)} />
            <Field label="Last updated" value={formatDateTime(ticket.updatedAt)} />
          </dl>
          {isSuperAdmin ? (
            <div className="mt-4 max-w-xs">
              <Select
                label="Change priority (Super Admin)"
                value={ticket.priority}
                onChange={(event) => setPriority({ ticketId: ticket.id, priority: event.target.value, actor })}
                options={Object.values(TICKET_PRIORITY).map((value) => ({ value, label: TICKET_PRIORITY_LABELS[value] }))}
              />
            </div>
          ) : null}
        </Card>

        <Card title="Requester">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" value={ticket.requester.name} />
            <Field label="Type" value={ticket.requester.type} />
            <Field label="Requester ID" value={ticket.requester.id} />
            <Field label="Email" value={ticket.requester.email} />
            <Field label="Phone" value={ticket.requester.phone} />
          </dl>
        </Card>
      </div>

      <Card title="Related records">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Customer</dt>
            <dd className="text-sm font-medium">
              {ticket.relatedCustomerId ? (
                <Button variant="ghost" size="sm" className="h-auto px-0" to={routePaths.admin.customerDetail(ticket.relatedCustomerId)}>
                  {ticket.relatedCustomerId}
                </Button>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Pharmacy</dt>
            <dd className="text-sm font-medium">
              {ticket.relatedPharmacyId ? (
                <Button variant="ghost" size="sm" className="h-auto px-0" to={routePaths.admin.pharmacyDetail(ticket.relatedPharmacyId)}>
                  {ticket.relatedPharmacyId}
                </Button>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Reservation</dt>
            <dd className="text-sm font-medium">
              {ticket.relatedReservationId ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto px-0"
                  to={routePaths.admin.reservationDetail(ticket.relatedReservationId)}
                >
                  {ticket.relatedReservationId}
                </Button>
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>
      </Card>

      <Card title="Conversation">
        {ticket.messages?.length ? (
          <ul className="space-y-3">
            {ticket.messages.map((msg) => (
              <li key={msg.id} className="rounded-lg border border-border bg-canvas p-3 text-sm">
                <p className="text-xs font-medium uppercase text-muted">{msg.type.replace('_', ' ')}</p>
                <p className="mt-1">{msg.body}</p>
                <p className="mt-2 text-xs text-muted">
                  {formatDateTime(msg.at)} · {msg.author}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No messages yet.</p>
        )}
      </Card>

      <Card title="Assignment & escalation">
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Assignment history</p>
            {ticket.assignmentHistory?.length ? (
              <ul className="space-y-2 text-sm">
                {ticket.assignmentHistory.map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="rounded-lg border border-border p-3">
                    <p>
                      {adminNameById(adminUsers, entry.from)} → {adminNameById(adminUsers, entry.to)}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDateTime(entry.at)} · {entry.actor}
                      {entry.note ? ` · ${entry.note}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Not assigned yet.</p>
            )}
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Escalation history</p>
            {ticket.escalationHistory?.length ? (
              <ul className="space-y-2 text-sm">
                {ticket.escalationHistory.map((entry) => (
                  <li key={entry.id} className="rounded-lg border border-border p-3">
                    <p className="font-medium">{entry.reason}</p>
                    <p className="text-muted">
                      {formatDateTime(entry.at)} · {entry.actor} · {TICKET_PRIORITY_LABELS[entry.priority]}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No escalations.</p>
            )}
          </div>
          {ticket.resolution ? (
            <div className="rounded-lg border border-success bg-success-soft p-3 text-sm">
              <p className="font-medium text-success">Resolution</p>
              <p className="mt-1">{ticket.resolution.summary}</p>
              <p className="mt-1 text-xs text-muted">
                {formatDateTime(ticket.resolution.resolvedAt)} · {ticket.resolution.resolvedBy.name}
              </p>
            </div>
          ) : null}
        </div>
      </Card>

      <Card title="Activity & audit history" description="Newest events first. Values show before → after where applicable.">
        <TicketActivityTimeline
          entries={activityEntries}
          emptyDescription="Actions on this ticket will appear here and in the platform audit log (mock)."
        />
      </Card>

      <Card title="Internal notes">
        {ticket.internalNotes?.length ? (
          <ul className="space-y-2">
            {ticket.internalNotes.map((note) => (
              <li key={note.id} className="rounded-lg border border-border bg-canvas p-3 text-sm">
                <p>{note.text}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatDateTime(note.at)} · {note.author.name} · {note.author.role}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No internal notes.</p>
        )}
      </Card>

      {canMutate ? (
        <Card title="Actions">
          <div className="flex flex-wrap gap-2">
            {canAssign ? (
              <Button size="sm" onClick={() => setAssignOpen(true)}>
                Assign
              </Button>
            ) : null}
            {canReply ? (
              <Button size="sm" variant="outline" onClick={() => setReplyOpen(true)}>
                Reply
              </Button>
            ) : null}
            {canPerformSupportAction(actor, 'internalNote', ticket).ok ? (
              <Button size="sm" variant="outline" onClick={() => setNoteOpen(true)}>
                Add note
              </Button>
            ) : null}
            {canEscalate ? (
              <Button size="sm" variant="outline" onClick={() => setEscalateOpen(true)}>
                Escalate
              </Button>
            ) : null}
            {canResolve && ticket.status !== 'RESOLVED' ? (
              <Button size="sm" onClick={() => setResolveOpen(true)}>
                Resolve
              </Button>
            ) : null}
            {canClose && ticket.status === 'RESOLVED' ? (
              <Button size="sm" variant="outline" onClick={() => closeTicket({ ticketId: ticket.id, actor })}>
                Close ticket
              </Button>
            ) : null}
            {canReopen && ticket.status === 'CLOSED' ? (
              <Button size="sm" variant="outline" onClick={() => reopenTicket({ ticketId: ticket.id, actor })}>
                Reopen
              </Button>
            ) : null}
          </div>
          {!isSuperAdmin ? (
            <p className="mt-3 text-xs text-muted">Close and reopen are limited to Super Admin in this mock workflow.</p>
          ) : null}
        </Card>
      ) : null}

      <AssignTicketModal
        open={assignOpen}
        adminOptions={assigneeOptions}
        onClose={() => setAssignOpen(false)}
        onConfirm={(values) => {
          assignTicket({
            ticketId: ticket.id,
            toAdminId: values.toAdminId,
            note: values.note,
            actor,
            adminDirectory: adminUsers,
          })
          setAssignOpen(false)
        }}
      />
      <ReplyTicketModal
        open={replyOpen}
        onClose={() => setReplyOpen(false)}
        onConfirm={(body) => {
          addPublicReply({ ticketId: ticket.id, body, actor })
          setReplyOpen(false)
        }}
      />
      <InternalNoteModal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        onConfirm={(text) => {
          addInternalNote({ ticketId: ticket.id, text, actor })
          setNoteOpen(false)
        }}
      />
      <EscalateTicketModal
        open={escalateOpen}
        currentPriority={ticket.priority}
        onClose={() => setEscalateOpen(false)}
        onConfirm={(values) => {
          escalateTicket({ ticketId: ticket.id, reason: values.reason, priority: values.priority, actor })
          setEscalateOpen(false)
        }}
      />
      <ResolveTicketModal
        open={resolveOpen}
        onClose={() => setResolveOpen(false)}
        onConfirm={(summary) => {
          resolveTicket({ ticketId: ticket.id, summary, actor })
          setResolveOpen(false)
        }}
      />
    </div>
  )
}
