import { PriorityBadge } from '../../../../components/ui/PriorityBadge'
import { TICKET_PRIORITY_LABELS } from '../../../../constants/supportTickets'

export function TicketPriorityBadge({ priority }) {
  return <PriorityBadge priority={priority} labelMap={TICKET_PRIORITY_LABELS} />
}
