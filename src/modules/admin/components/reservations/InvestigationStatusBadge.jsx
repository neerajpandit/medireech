import { Badge } from '../../../../components/ui/Badge'
import { INVESTIGATION_STATUS_LABELS } from '../../../../constants/reservationInvestigations'

const tones = {
  NONE: 'neutral',
  FLAGGED: 'pending',
  ESCALATED: 'error',
  RESOLVED: 'success',
}

export function InvestigationStatusBadge({ status }) {
  const key = status ?? 'NONE'
  return <Badge tone={tones[key] ?? 'neutral'}>{INVESTIGATION_STATUS_LABELS[key] ?? key}</Badge>
}
