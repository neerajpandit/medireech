import { Badge } from '../../../../components/ui/Badge'
import { formatDateTime } from '../../../../utils/format'
import { SUPPORT_ACTIVITY_LABELS } from '../../utils/supportTicketAudit'

const ACTION_TONES = {
  SUPPORT_TICKET_ASSIGNED: 'info',
  SUPPORT_TICKET_REASSIGNED: 'info',
  SUPPORT_TICKET_REPLY_SENT: 'primary',
  SUPPORT_TICKET_STATUS_CHANGED: 'pending',
  SUPPORT_TICKET_ESCALATED: 'danger',
  SUPPORT_TICKET_ESCALATION_RESOLVED: 'success',
  SUPPORT_TICKET_PRIORITY_CHANGED: 'pending',
  SUPPORT_TICKET_CLOSED: 'neutral',
  SUPPORT_TICKET_REOPENED: 'info',
  SUPPORT_TICKET_CREATED: 'neutral',
}

export function TicketActivityTimeline({ entries, emptyDescription }) {
  if (!entries?.length) {
    return <p className="text-sm text-muted">{emptyDescription ?? 'No activity recorded yet.'}</p>
  }

  return (
    <ul className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
      {entries.map((entry) => {
        const tone = ACTION_TONES[entry.action] ?? 'neutral'
        const label = SUPPORT_ACTIVITY_LABELS[entry.action] ?? entry.action
        return (
          <li key={entry.id} className="rounded-lg border border-line bg-canvas p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-sm font-medium text-ink">{entry.description ?? label}</p>
              <Badge tone={tone}>{label}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted">
              {formatDateTime(entry.at)} · {entry.actorName} · {entry.actorRole}
            </p>
            {entry.previousValue != null || entry.newValue != null ? (
              <p className="mt-1 text-sm text-muted">
                <span className="text-ink">{entry.previousValue ?? '—'}</span>
                {' → '}
                <span className="font-medium text-ink">{entry.newValue ?? '—'}</span>
              </p>
            ) : null}
            {entry.metadata?.note ? <p className="mt-2 text-sm text-ink">{entry.metadata.note}</p> : null}
          </li>
        )
      })}
    </ul>
  )
}
