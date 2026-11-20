import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { PHARMACY_VERIFICATION_STATUS } from '../../../../constants/pharmacySettings'
import {
  OWNER_SETUP_STATUS,
  PHARMACY_ACCOUNT_STATUS,
  PHARMACY_OPERATING_DISPLAY,
} from '../../../../constants/approvedPharmacies'
import { Badge } from '../../../../components/ui/Badge'

export function VerificationStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={PHARMACY_VERIFICATION_STATUS} status={status} />
}

export function AccountStatusBadge({ status }) {
  return <StatusBadgeFromMap statusMap={PHARMACY_ACCOUNT_STATUS} status={status} />
}

export function OwnerSetupBadge({ status }) {
  return <StatusBadgeFromMap statusMap={OWNER_SETUP_STATUS} status={status} />
}

export function OperatingStatusBadge({ operatingResult }) {
  const config =
    PHARMACY_OPERATING_DISPLAY[operatingResult?.status] ?? PHARMACY_OPERATING_DISPLAY.SCHEDULE_ONLY
  return <Badge tone={config.tone}>{config.label}</Badge>
}
