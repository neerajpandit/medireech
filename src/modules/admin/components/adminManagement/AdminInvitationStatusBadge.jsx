import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { OPS_ADMIN_INVITATION_STATUS } from '../../../../constants/adminInvitations'

export function AdminInvitationStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={OPS_ADMIN_INVITATION_STATUS} status={status} />
}
