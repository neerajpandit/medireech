import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { StatusBadge } from '../../../../components/ui/StatusBadge'
import { formatDateTime } from '../../../../utils/format'
import { ReservationCountdown } from './ReservationCountdown'
import { ReservationRowActions } from './ReservationRowActions'

export function ReservationMobileList({
  rows,
  emptyTitle,
  emptyDescription,
  onView,
  onAccept,
  onReject,
  onReady,
  onCollected,
}) {
  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <ul className="space-y-3 md:hidden">
      {rows.map((reservation) => (
        <li key={reservation.id}>
          <Card padded className="shadow-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">{reservation.code}</p>
                <p className="text-sm text-muted">{reservation.customer.name}</p>
              </div>
              <StatusBadge status={reservation.status} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted">Medicines</dt>
                <dd className="font-medium text-ink">{reservation.medicines.length}</dd>
              </div>
              <div>
                <dt className="text-muted">Time left</dt>
                <dd>
                  <ReservationCountdown expiresAt={reservation.expiresAt} status={reservation.status} />
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted">Requested</dt>
                <dd className="text-ink">{formatDateTime(reservation.requestedAt)}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-line pt-3">
              <ReservationRowActions
                reservation={reservation}
                onView={onView}
                onAccept={onAccept}
                onReject={onReject}
                onReady={onReady}
                onCollected={onCollected}
              />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
