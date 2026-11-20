import { formatRelative } from '../../utils/format'

export function ActivityList({ items }) {
  return (
    <ol className="space-y-4">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm text-ink">{item.text}</p>
            <p className="text-xs text-muted">{formatRelative(item.at)}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
