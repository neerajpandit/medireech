import { RESERVATION_STATUS } from '../../constants/reservationStatus'
import { Badge } from './Badge'

export function StatusBadge({ status }) {
  const config = RESERVATION_STATUS[status] ?? { label: status, tone: 'neutral' }
  return <Badge tone={config.tone}>{config.label}</Badge>
}
