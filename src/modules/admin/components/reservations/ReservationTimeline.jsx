import { StatusBadge } from '../../../../components/ui/StatusBadge'
import { formatDateTime } from '../../../../utils/format'

export function ReservationTimeline({ statusHistory }) {
  if (!statusHistory?.length) {
    return <p className="text-sm text-muted">No timeline events recorded.</p>
  }

  return (
    <ol className="space-y-3 border-l border-border pl-4">
      {[...statusHistory]
        .sort((a, b) => new Date(b.at) - new Date(a.at))
        .map((entry) => (
          <li key={`${entry.status}-${entry.at}`} className="relative">
            <span className="absolute -left-[1.35rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={entry.status} />
              <span className="text-xs text-muted">{formatDateTime(entry.at)}</span>
            </div>
            {entry.note ? <p className="mt-1 text-sm text-muted">{entry.note}</p> : null}
          </li>
        ))}
    </ol>
  )
}
