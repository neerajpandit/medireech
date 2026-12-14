import { Badge } from '../../../../components/ui/Badge'
import { SUGGESTION_STATUS_LABELS } from '../../../../constants/medicines'

const tones = {
  PENDING_REVIEW: 'pending',
  UNDER_REVIEW: 'info',
  ACTION_REQUIRED: 'pending',
  APPROVED: 'success',
  REJECTED: 'error',
}

export function SuggestionStatusBadge({ status }) {
  return <Badge tone={tones[status] ?? 'neutral'}>{SUGGESTION_STATUS_LABELS[status] ?? status}</Badge>
}
