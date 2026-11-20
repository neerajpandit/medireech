import { Badge } from '../../../../components/ui/Badge'
import { CATALOGUE_STATUS_LABELS } from '../../../../constants/medicines'

const tones = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
}

export function MedicineStatusBadge({ status }) {
  return <Badge tone={tones[status] ?? 'neutral'}>{CATALOGUE_STATUS_LABELS[status] ?? status}</Badge>
}
