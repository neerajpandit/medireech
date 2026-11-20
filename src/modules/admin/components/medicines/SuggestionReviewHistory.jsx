import { formatDateTime } from '../../../../utils/format'

export function SuggestionReviewHistory({ history }) {
  if (!history?.length) return <p className="text-sm text-muted">No review history yet.</p>

  return (
    <ol className="space-y-3 border-l border-border pl-4">
      {[...history]
        .sort((a, b) => new Date(b.at) - new Date(a.at))
        .map((entry) => (
          <li key={entry.id} className="relative">
            <span className="absolute -left-[1.35rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
            <p className="text-sm font-medium text-ink">{entry.summary}</p>
            <p className="text-xs text-muted">
              {formatDateTime(entry.at)} · {entry.actorType === 'admin' ? 'Admin action' : 'Pharmacy'} · {entry.actor}
            </p>
            {entry.message ? <p className="mt-1 text-sm text-muted">{entry.message}</p> : null}
          </li>
        ))}
    </ol>
  )
}
