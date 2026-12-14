import { Drawer } from '../../../../components/ui/Drawer'
import { StatusBadge } from '../../../../components/ui/StatusBadge'
import { PHARMACY_ROLES } from '../../../../constants/roles'
import { RESERVATION_STATUS } from '../../../../constants/reservationStatus'
import { useAuth } from '../../../../hooks/useAuth'
import { formatDateTime } from '../../../../utils/format'
import { ReservationCountdown } from './ReservationCountdown'

function DetailSection({ title, children }) {
  return (
    <section className="border-b border-line pb-4 last:border-b-0 last:pb-0">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-2 space-y-2 text-sm text-ink">{children}</div>
    </section>
  )
}

export function ReservationDetailDrawer({ open, reservation, onClose }) {
  const user = useAuth()
  const canViewPrescription = user && PHARMACY_ROLES.includes(user.role)

  if (!reservation) return null

  return (
    <Drawer
      open={open}
      layout="panel"
      side="right"
      title={reservation.code}
      description={RESERVATION_STATUS[reservation.status]?.label ?? reservation.status}
      onClose={onClose}
    >
      <div className="space-y-5">
        <DetailSection title="Status">
          <StatusBadge status={reservation.status} />
          {reservation.status === 'PENDING' ? (
            <p className="text-muted">
              SLA remaining:{' '}
              <ReservationCountdown expiresAt={reservation.expiresAt} status={reservation.status} />
            </p>
          ) : null}
          {reservation.rejectionReason ? (
            <p className="rounded-lg bg-danger-soft px-3 py-2 text-danger">{reservation.rejectionReason}</p>
          ) : null}
        </DetailSection>

        <DetailSection title="Customer">
          <p className="font-medium">{reservation.customer.name}</p>
          <p className="text-muted">{reservation.customer.phone}</p>
          <p className="text-muted">{reservation.customer.email}</p>
        </DetailSection>

        <DetailSection title="Medicines">
          <ul className="space-y-2">
            {reservation.medicines.map((medicine) => (
              <li key={`${medicine.name}-${medicine.strength}`} className="rounded-lg bg-canvas px-3 py-2">
                <p className="font-medium">{medicine.name}</p>
                <p className="text-muted">
                  {medicine.strength} · {medicine.form} · Qty {medicine.quantity}
                </p>
              </li>
            ))}
          </ul>
        </DetailSection>

        <DetailSection title="Prescription">
          {!reservation.prescription?.required ? (
            <p className="text-muted">Not required for this reservation.</p>
          ) : canViewPrescription ? (
            <>
              <p>
                Reference <span className="font-medium">{reservation.prescription.reference}</span>
              </p>
              <p className="text-muted">Prescriber: {reservation.prescription.prescriber}</p>
              <p className="text-muted">Uploaded: {formatDateTime(reservation.prescription.uploadedAt)}</p>
            </>
          ) : (
            <p className="text-muted">Prescription details are available to authorized pharmacy users only.</p>
          )}
        </DetailSection>

        <DetailSection title="Timestamps">
          <p>
            Requested: <span className="font-medium">{formatDateTime(reservation.requestedAt)}</span>
          </p>
          <p>
            Expires: <span className="font-medium">{formatDateTime(reservation.expiresAt)}</span>
          </p>
        </DetailSection>

        <DetailSection title="Status history">
          <ol className="space-y-2">
            {[...reservation.statusHistory]
              .sort((left, right) => new Date(right.at) - new Date(left.at))
              .map((entry) => (
                <li key={`${entry.status}-${entry.at}`} className="rounded-lg border border-line px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={entry.status} />
                    <span className="text-xs text-muted">{formatDateTime(entry.at)}</span>
                  </div>
                  {entry.note ? <p className="mt-1 text-muted">{entry.note}</p> : null}
                </li>
              ))}
          </ol>
        </DetailSection>
      </div>
    </Drawer>
  )
}
