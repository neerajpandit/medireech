import { RESERVATION_STATUS } from '../../../constants/reservationStatus'
import { countReservationsByStatus } from '../data/reservations.mock'
import { isWithinRange } from './reportCalculations'
import {
  buildExpiredBatchAlerts,
  buildExpiringSoonAlerts,
  buildInventoryKpis,
  buildLowStockAlerts,
  getMedicineStockStatus,
} from './inventoryCalculations'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function calculatePharmacyReservationKpis(reservations) {
  const counts = countReservationsByStatus(reservations)
  return {
    total: reservations.length,
    pending: counts.PENDING ?? 0,
    confirmed: counts.CONFIRMED ?? 0,
    readyForPickup: counts.READY_FOR_PICKUP ?? 0,
    collected: counts.COLLECTED ?? 0,
    rejected: counts.REJECTED ?? 0,
    expired: counts.EXPIRED ?? 0,
    cancelled: counts.CANCELLED ?? 0,
  }
}

export function selectPendingReservationsForDashboard(reservations) {
  return [...reservations]
    .filter((row) => row.status === 'PENDING')
    .sort((left, right) => new Date(left.expiresAt) - new Date(right.expiresAt))
    .map((row) => ({
      id: row.id,
      code: row.code,
      customer: row.customer?.name ?? 'Customer',
      itemCount: row.medicines?.length ?? 0,
      requestedAt: row.requestedAt,
      expiresAt: row.expiresAt,
      status: row.status,
      medicineSummary: row.medicines?.map((item) => item.name).join(', ') ?? '—',
    }))
}

export function buildInventoryDashboardAlerts(medicines, batches, now = Date.now()) {
  const lowStock = buildLowStockAlerts(medicines, batches, now).map((row) => ({
    id: `low_${row.medicineId}`,
    medicine: row.medicineName,
    batchNumber: row.batchNumber,
    availableQuantity: row.quantity,
    expiryDate: row.expiryDate,
    severity: 'low',
    kind: row.kind,
  }))

  const expiring = buildExpiringSoonAlerts(medicines, batches, now).map((row) => ({
    id: `exp_${row.medicineId}_${row.batchNumber}`,
    medicine: row.medicineName,
    batchNumber: row.batchNumber,
    availableQuantity: row.quantity,
    expiryDate: row.expiryDate,
    severity: 'pending',
    kind: row.kind,
  }))

  const expired = buildExpiredBatchAlerts(medicines, batches, now).map((row) => ({
    id: `expired_${row.medicineId}_${row.batchNumber}`,
    medicine: row.medicineName,
    batchNumber: row.batchNumber,
    availableQuantity: row.quantity,
    expiryDate: row.expiryDate,
    severity: 'critical',
    kind: row.kind,
  }))

  const outOfStock = medicines
    .filter((medicine) => getMedicineStockStatus(medicine, batches, now) === 'OUT_OF_STOCK')
    .map((medicine) => ({
      id: `oos_${medicine.id}`,
      medicine: medicine.name,
      batchNumber: null,
      availableQuantity: 0,
      expiryDate: null,
      severity: 'critical',
      kind: 'out_of_stock',
    }))

  return [...lowStock, ...expiring, ...expired, ...outOfStock].slice(0, 12)
}

export function buildPharmacyInventoryKpis(medicines, batches, now = Date.now()) {
  return buildInventoryKpis(medicines, batches, now)
}

export function buildDailyReservationTrend(reservations, range) {
  const scoped = range
    ? reservations.filter((row) => isWithinRange(row.requestedAt, range))
    : reservations
  const buckets = {}
  for (const row of scoped) {
    const date = new Date(row.requestedAt)
    const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    buckets[label] = (buckets[label] ?? 0) + 1
  }
  return Object.entries(buckets).map(([day, reservationsCount]) => ({
    day,
    reservations: reservationsCount,
  }))
}

export function buildWeeklyReservationVolume(reservations, range) {
  const scoped = range
    ? reservations.filter((row) => isWithinRange(row.requestedAt, range))
    : reservations
  const buckets = DAY_LABELS.reduce((acc, label) => ({ ...acc, [label]: 0 }), {})
  for (const row of scoped) {
    const label = DAY_LABELS[new Date(row.requestedAt).getDay()]
    buckets[label] = (buckets[label] ?? 0) + 1
  }
  return DAY_LABELS.map((day) => ({ day, reservations: buckets[day] }))
}

export function buildReservationStatusDistribution(reservations) {
  const counts = countReservationsByStatus(reservations)
  return Object.entries(counts).map(([status, value]) => ({
    name: RESERVATION_STATUS[status]?.label ?? status,
    value,
  }))
}

export function buildPharmacyRecentActivity(reservations, batches, limit = 8) {
  const reservationEvents = reservations.flatMap((reservation) =>
    (reservation.statusHistory ?? []).map((entry) => ({
      id: `${reservation.id}_${entry.at}_${entry.status}`,
      at: entry.at,
      text: `${reservation.code}: ${entry.note ?? entry.status}`,
    })),
  )

  const batchEvents = batches
    .filter((batch) => batch.lastAdjustment?.at)
    .map((batch) => ({
      id: `batch_${batch.id}_${batch.lastAdjustment.at}`,
      at: batch.lastAdjustment.at,
      text: `Batch ${batch.batchNumber} stock ${batch.lastAdjustment.type} (${batch.lastAdjustment.reason})`,
    }))

  return [...reservationEvents, ...batchEvents]
    .sort((left, right) => new Date(right.at) - new Date(left.at))
    .slice(0, limit)
}
