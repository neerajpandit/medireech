import { Badge } from './Badge'

export function StatusBadgeFromMap({ statusMap, status, emptyLabel = '—' }) {
  if (!status) {
    return <span className="text-sm text-muted">{emptyLabel}</span>
  }
  const config = statusMap[status] ?? { label: status, tone: 'neutral' }
  return <Badge tone={config.tone}>{config.label}</Badge>
}
