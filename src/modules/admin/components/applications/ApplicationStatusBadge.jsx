import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { APPLICATION_STATUS } from '../../../../constants/pharmacyApplications'

export function ApplicationStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={APPLICATION_STATUS} status={status} />
}
