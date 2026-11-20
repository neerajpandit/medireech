import { PriorityBadge } from '../../../../components/ui/PriorityBadge'
import { ISSUE_PRIORITY_LABELS } from '../../../../constants/reservationInvestigations'

export function IssuePriorityBadge({ priority }) {
  return <PriorityBadge priority={priority} labelMap={ISSUE_PRIORITY_LABELS} />
}
