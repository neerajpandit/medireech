import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { STOCK_STATUS } from '../../../../constants/inventoryStatus'

export function StockStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={STOCK_STATUS} status={status} />
}
