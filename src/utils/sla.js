export function getSlaVisualState(remaining) {
  if (remaining.expired) return 'expired'
  const minutesLeft = remaining.remainingMs / 60000
  if (minutesLeft >= 10) return 'normal'
  if (minutesLeft >= 5) return 'warning'
  return 'urgent'
}

const slaCountdownClasses = {
  normal: 'text-ink',
  warning: 'text-pending',
  urgent: 'font-semibold text-danger',
  expired: 'text-muted',
}

export function slaCountdownClassName(remaining) {
  return slaCountdownClasses[getSlaVisualState(remaining)] ?? slaCountdownClasses.normal
}
