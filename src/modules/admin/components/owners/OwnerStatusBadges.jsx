import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import {
  OWNER_ACCOUNT_STATUS,
  OWNER_CREDENTIAL_STATUS,
  OWNER_INVITATION_STATUS,
} from '../../../../constants/pharmacyOwners'

export function OwnerAccountStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={OWNER_ACCOUNT_STATUS} status={status} />
}

export function OwnerInvitationStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={OWNER_INVITATION_STATUS} status={status} />
}

export function OwnerCredentialStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={OWNER_CREDENTIAL_STATUS} status={status} />
}
