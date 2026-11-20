import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { EXPIRY_STATUS } from '../../../../constants/inventoryStatus'

export function ExpiryStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={EXPIRY_STATUS} status={status} />
}
