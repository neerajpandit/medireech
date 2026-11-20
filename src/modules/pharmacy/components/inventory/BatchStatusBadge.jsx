import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { BATCH_STATUS } from '../../../../constants/inventoryStatus'

export function BatchStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={BATCH_STATUS} status={status} />
}
