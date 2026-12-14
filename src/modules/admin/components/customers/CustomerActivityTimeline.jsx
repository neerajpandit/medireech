import { formatDateTime } from '../../../../utils/format'

export function CustomerActivityTimeline({ history }) {
  const sorted = [...(history ?? [])].sort((left, right) => new Date(right.at) - new Date(left.at))

  if (!sorted.length) {
    return <p className="text-sm text-muted">No activity recorded.</p>
  }

  return (
    <ol className="relative space-y-4 border-l border-line pl-4">
      {sorted.map((event) => (
        <li key={event.id} className="relative">
          <span
            className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-surface ${
              event.actorType === 'admin' ? 'bg-primary' : 'bg-secondary'
            }`}
          />
          <p className="text-sm font-medium text-ink">{event.summary}</p>
          <p className="text-xs text-muted">
            {formatDateTime(event.at)} · {event.actorType === 'admin' ? 'Admin' : 'Customer'}: {event.actor}
          </p>
        </li>
      ))}
    </ol>
  )
}
