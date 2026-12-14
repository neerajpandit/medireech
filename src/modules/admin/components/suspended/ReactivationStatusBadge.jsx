import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { REACTIVATION_REQUEST_STATUS, SUSPENSION_REVIEW_STATUS } from '../../../../constants/suspension'

export function ReactivationStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={REACTIVATION_REQUEST_STATUS} status={status} />
}

export function SuspensionReviewStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={SUSPENSION_REVIEW_STATUS} status={status} />
}
