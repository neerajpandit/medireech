import { Card } from '../../../components/ui/Card'
import { useCountdown } from '../../../hooks/useCountdown'
import { formatClock } from '../../../utils/format'

export function ResponseWindow({ reservation }) {
  const expiresAt = reservation?.expiresAt ?? new Date(0).toISOString()
  const remaining = useCountdown(expiresAt)
  const summary = reservation?.medicineSummary ?? reservation?.medicine ?? 'Reservation items'

  if (!reservation) {
    return (
      <Card title="15-minute response window" description="No pending reservation requires a response right now.">
        <p className="text-sm text-muted">When customers submit requests, the nearest expiry appears here.</p>
      </Card>
    )
  }

  return (
    <Card
      title="15-minute response window"
      description="Pharmacies are expected to accept or decline before the reservation expires."
    >
      <p className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-ink">
        {formatClock(remaining)}
      </p>
      <p className="mt-3 text-sm text-muted">
        Next deadline is <span className="font-medium text-ink">{reservation.code}</span> for {summary}.
      </p>
      <p className="mt-2 text-sm text-ink">
        {remaining.expired ? 'This window has closed.' : 'The clock continues from the saved expiry time.'}
      </p>
    </Card>
  )
}
