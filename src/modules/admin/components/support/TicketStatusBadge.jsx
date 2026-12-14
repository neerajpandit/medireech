import { Badge } from '../../../../components/ui/Badge'
import { TICKET_STATUS_LABELS } from '../../../../constants/supportTickets'

const tones = {
  OPEN: 'info',
  ASSIGNED: 'info',
  IN_PROGRESS: 'pending',
  WAITING_FOR_CUSTOMER: 'pending',
  WAITING_FOR_PHARMACY: 'pending',
  ESCALATED: 'error',
  RESOLVED: 'success',
  CLOSED: 'neutral',
}

export function TicketStatusBadge({ status }) {
  return <Badge tone={tones[status] ?? 'neutral'}>{TICKET_STATUS_LABELS[status] ?? status}</Badge>
}
