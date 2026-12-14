import { useCountdown } from '../../../../hooks/useCountdown'
import { formatClock } from '../../../../utils/format'
import { slaCountdownClassName } from '../../../../utils/sla'
import { cn } from '../../../../utils/cn'

export function ReservationCountdown({ expiresAt, status, className }) {
  const remaining = useCountdown(expiresAt)
  const showSla = status === 'PENDING'

  if (!showSla) {
    return <span className={cn('text-sm text-muted', className)}>—</span>
  }

  const label = remaining.expired ? 'Expired' : formatClock(remaining)

  return (
    <span className={cn('font-mono text-sm tabular-nums', slaCountdownClassName(remaining), className)}>
      {label}
    </span>
  )
}
