import { initialInventoryBatches, initialInventoryMedicines, loadMockInventory } from './inventory.mock'
import { loadMockReservations, mockReservations } from './reservations.mock'

const RESPONSE_STATUSES = new Set(['CONFIRMED', 'REJECTED', 'EXPIRED'])

export function deriveResponseTimestamp(reservation) {
  const responses = reservation.statusHistory?.filter((entry) => RESPONSE_STATUSES.has(entry.status)) ?? []
  if (!responses.length) return null
  return responses.sort((left, right) => new Date(left.at) - new Date(right.at))[0].at
}

export function enrichReservationForReports(reservation) {
  const respondedAt = deriveResponseTimestamp(reservation)
  const requestedMs = new Date(reservation.requestedAt).getTime()
  const responseTimeMinutes =
    respondedAt && !Number.isNaN(requestedMs)
      ? Math.max(0, Math.round((new Date(respondedAt).getTime() - requestedMs) / 60000))
      : null

  let pickupStatus = 'Not applicable'
  if (reservation.status === 'COLLECTED') pickupStatus = 'Collected'
  else if (['CONFIRMED', 'READY_FOR_PICKUP'].includes(reservation.status)) pickupStatus = 'Awaiting pickup'
  else if (reservation.status === 'REJECTED') pickupStatus = 'Rejected'
  else if (reservation.status === 'EXPIRED') pickupStatus = 'Expired'
  else if (reservation.status === 'CANCELLED') pickupStatus = 'Cancelled'
  else if (reservation.status === 'PENDING') pickupStatus = 'Pending response'

  const medicineSummary = reservation.medicines
    .map((medicine) => `${medicine.name} (${medicine.quantity})`)
    .join('; ')

  const totalQuantity = reservation.medicines.reduce((sum, medicine) => sum + (medicine.quantity ?? 0), 0)

  return {
    ...reservation,
    respondedAt,
    responseTimeMinutes,
    pickupStatus,
    medicineSummary,
    totalQuantity,
  }
}

export function enrichReservationsForReports(reservations) {
  return reservations.map(enrichReservationForReports)
}

export function loadReportsData() {
  return Promise.all([loadMockReservations(), loadMockInventory()]).then(([reservations, inventory]) => ({
    reservations: enrichReservationsForReports(reservations),
    medicines: inventory.medicines,
    batches: inventory.batches,
  }))
}

export function getStaticReportsSnapshot() {
  return {
    reservations: enrichReservationsForReports(structuredClone(mockReservations)),
    medicines: structuredClone(initialInventoryMedicines),
    batches: structuredClone(initialInventoryBatches),
  }
}
