import { PRIORITY_LEVEL_TONES } from '../../constants/priorityBadge'
import { Badge } from './Badge'

export function PriorityBadge({ priority, labelMap, emptyLabel = '—' }) {
  if (!priority) {
    return <span className="text-sm text-muted">{emptyLabel}</span>
  }
  const label = labelMap?.[priority] ?? priority
  return <Badge tone={PRIORITY_LEVEL_TONES[priority] ?? 'neutral'}>{label}</Badge>
}
