import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { APPLICATION_DOC_STATUS } from '../../../../constants/pharmacyApplications'

export function ApplicationDocStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={APPLICATION_DOC_STATUS} status={status} />
}
