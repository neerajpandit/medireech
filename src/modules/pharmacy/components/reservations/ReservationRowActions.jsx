import { Button } from '../../../../components/ui/Button'
import { canTransitionReservation, isReservationExpired } from '../../utils/reservationQueries'

export function ReservationRowActions({ reservation, onView, onAccept, onReject, onReady, onCollected }) {
  const expired = isReservationExpired(reservation)

  if (reservation.status === 'PENDING') {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="ghost" onClick={() => onView(reservation)}>
          View
        </Button>
        <Button
          size="sm"
          variant="primary"
          disabled={!canTransitionReservation(reservation, 'accept')}
          onClick={() => onAccept(reservation)}
        >
          Accept
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!canTransitionReservation(reservation, 'reject')}
          onClick={() => onReject(reservation)}
        >
          Reject
        </Button>
        {expired ? (
          <span className="self-center text-xs text-muted">SLA expired</span>
        ) : null}
      </div>
    )
  }

  if (reservation.status === 'CONFIRMED') {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="ghost" onClick={() => onView(reservation)}>
          View
        </Button>
        <Button size="sm" variant="primary" onClick={() => onReady(reservation)}>
          Ready for pickup
        </Button>
      </div>
    )
  }

  if (reservation.status === 'READY_FOR_PICKUP') {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="ghost" onClick={() => onView(reservation)}>
          View
        </Button>
        <Button size="sm" variant="primary" onClick={() => onCollected(reservation)}>
          Mark collected
        </Button>
      </div>
    )
  }

  return (
    <Button size="sm" variant="ghost" onClick={() => onView(reservation)}>
      View details
    </Button>
  )
}
