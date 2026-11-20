import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { CUSTOMER_ACCOUNT_STATUS } from '../../../../constants/customers'

export function CustomerStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={CUSTOMER_ACCOUNT_STATUS} status={status} />
}
