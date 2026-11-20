import { isOpenInvestigationStatus } from '../../../constants/reservationInvestigations'
import { platformPharmacySnapshots, platformReservationMetaById } from '../data/platformReservationMeta'

const RESPONSE_STATUSES = new Set(['CONFIRMED', 'REJECTED'])

export function getPharmacyRespondedAt(reservation) {
  const entry = reservation.statusHistory?.find((row) => RESPONSE_STATUSES.has(row.status))
  return entry?.at ?? null
}

export function enrichPlatformReservation(reservation) {
  const meta = platformReservationMetaById[reservation.id] ?? {}
  const pharmacyRespondedAt = reservation.pharmacyRespondedAt ?? getPharmacyRespondedAt(reservation)
  return {
    ...reservation,
    createdAt: reservation.createdAt || reservation.requestedAt,
    pharmacyId: reservation.pharmacyId || meta.pharmacyId || null,
    pharmacyName: reservation.pharmacyName || meta.pharmacyName || 'Pharmacy',
    customerId: reservation.customerId || meta.customerId || reservation.customer?.id || null,
    city: reservation.city || meta.city || '—',
    state: reservation.state || meta.state || '—',
    pharmacyRespondedAt,
    medicineCount: reservation.medicineCount ?? reservation.medicines?.length ?? 0,
  }
}

export function enrichPlatformReservations(reservations) {
  return reservations.map(enrichPlatformReservation)
}

export function responseDurationMs(reservation) {
  if (!reservation.pharmacyRespondedAt || !reservation.createdAt) return null
  return new Date(reservation.pharmacyRespondedAt).getTime() - new Date(reservation.createdAt).getTime()
}

export function formatDurationMs(ms) {
  if (ms == null || Number.isNaN(ms) || ms < 0) return null
  const totalMinutes = Math.round(ms / 60000)
  if (totalMinutes < 60) return `${totalMinutes} min`
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

export function resolvePlatformDateRange(preset, customStart, customEnd) {
  if (!preset) return null
  const now = new Date()
  now.setHours(23, 59, 59, 999)
  if (preset === 'today') {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'last7') {
    const start = new Date(now)
    start.setDate(start.getDate() - 6)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'last30') {
    const start = new Date(now)
    start.setDate(start.getDate() - 29)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'last90') {
    const start = new Date(now)
    start.setDate(start.getDate() - 89)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'custom' && customStart && customEnd) {
    const start = new Date(customStart)
    start.setHours(0, 0, 0, 0)
    const end = new Date(customEnd)
    end.setHours(23, 59, 59, 999)
    return { start, end }
  }
  return null
}

export function filterByDateRange(rows, range, dateField = 'createdAt') {
  if (!range) return rows
  return rows.filter((row) => {
    const time = new Date(row[dateField]).getTime()
    return time >= range.start.getTime() && time <= range.end.getTime()
  })
}

export function getInvestigationForReservation(investigations, reservationId) {
  return investigations.find((row) => row.reservationId === reservationId) ?? null
}

export function investigationStatusForReservation(investigations, reservationId) {
  return getInvestigationForReservation(investigations, reservationId)?.status ?? 'NONE'
}

export function calculatePlatformKpis(reservations, investigations, dateRange) {
  const scoped = filterByDateRange(reservations, dateRange)
  const statusCounts = scoped.reduce((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1
    return acc
  }, {})

  const eligible = scoped.filter((row) => row.status !== 'CANCELLED')
  const acceptedStatuses = new Set(['CONFIRMED', 'READY_FOR_PICKUP', 'COLLECTED'])
  const acceptedCount = scoped.filter((row) => acceptedStatuses.has(row.status)).length
  const expiredCount = scoped.filter((row) => row.status === 'EXPIRED').length
  const collectedCount = scoped.filter((row) => row.status === 'COLLECTED').length

  const responseDurations = eligible
    .map(responseDurationMs)
    .filter((value) => value != null && value >= 0)

  const avgResponseMs =
    responseDurations.length > 0
      ? responseDurations.reduce((sum, value) => sum + value, 0) / responseDurations.length
      : null

  const acceptanceRate = eligible.length > 0 ? (acceptedCount / eligible.length) * 100 : null
  const expirationRate = eligible.length > 0 ? (expiredCount / eligible.length) * 100 : null
  const pickupRate = acceptedCount > 0 ? (collectedCount / acceptedCount) * 100 : null

  const invScoped = investigations.filter((inv) => {
    const reservation = scoped.find((row) => row.id === inv.reservationId)
    return Boolean(reservation)
  })

  return {
    total: scoped.length,
    pending: statusCounts.PENDING ?? 0,
    confirmed: statusCounts.CONFIRMED ?? 0,
    readyForPickup: statusCounts.READY_FOR_PICKUP ?? 0,
    collected: statusCounts.COLLECTED ?? 0,
    rejected: statusCounts.REJECTED ?? 0,
    expired: statusCounts.EXPIRED ?? 0,
    cancelled: statusCounts.CANCELLED ?? 0,
    avgResponseMs,
    acceptanceRate,
    expirationRate,
    pickupRate,
    openFlagged: invScoped.filter((row) => row.status === 'FLAGGED').length,
    escalated: invScoped.filter((row) => row.status === 'ESCALATED').length,
  }
}

export function filterPlatformReservations(rows, filters, investigations) {
  const search = filters.search.trim().toLowerCase()
  return rows.filter((row) => {
    if (filters.status && row.status !== filters.status) return false
    if (filters.pharmacyId && row.pharmacyId !== filters.pharmacyId) return false
    if (filters.city && row.city !== filters.city) return false
    if (filters.state && row.state !== filters.state) return false

    const investigation = getInvestigationForReservation(investigations, row.id)
    const invStatus = investigation?.status ?? 'NONE'
    if (filters.investigationStatus && invStatus !== filters.investigationStatus) return false
    if (filters.priority && investigation?.priority !== filters.priority) return false

    if (!search) return true
    const medicineHaystack = (row.medicines ?? []).map((med) => med.name).join(' ')
    const haystack = [
      row.code,
      row.id,
      row.customer?.name,
      row.customerId,
      row.pharmacyName,
      row.pharmacyId,
      medicineHaystack,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })
}

const PRIORITY_RANK = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, '': 0 }

export function sortPlatformReservations(rows, sortKey, investigations) {
  const copy = [...rows]
  copy.sort((a, b) => {
    if (sortKey === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
    if (sortKey === 'pending_longest') {
      if (a.status === 'PENDING' && b.status !== 'PENDING') return -1
      if (b.status === 'PENDING' && a.status !== 'PENDING') return 1
      if (a.status === 'PENDING' && b.status === 'PENDING') {
        return new Date(a.expiresAt ?? 0) - new Date(b.expiresAt ?? 0)
      }
      return new Date(b.createdAt) - new Date(a.createdAt)
    }
    if (sortKey === 'slow_response') {
      const da = responseDurationMs(a) ?? -1
      const db = responseDurationMs(b) ?? -1
      return db - da
    }
    if (sortKey === 'priority') {
      const ia = getInvestigationForReservation(investigations, a.id)
      const ib = getInvestigationForReservation(investigations, b.id)
      const pa = PRIORITY_RANK[ia?.priority ?? ''] ?? 0
      const pb = PRIORITY_RANK[ib?.priority ?? ''] ?? 0
      return pb - pa
    }
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
  return copy
}

export function paginatePlatformRows(rows, page, pageSize) {
  const total = rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), page: safePage, pageCount, total }
}

export function uniquePharmacyOptions(reservations) {
  const map = new Map()
  for (const row of reservations) {
    if (!map.has(row.pharmacyId)) map.set(row.pharmacyId, row.pharmacyName)
  }
  return [...map.entries()].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label))
}

export function uniqueCities(reservations) {
  return [...new Set(reservations.map((row) => row.city).filter(Boolean))].sort()
}

export function uniqueStates(reservations) {
  return [...new Set(reservations.map((row) => row.state).filter(Boolean))].sort()
}

export function getPharmacySnapshot(pharmacyId) {
  return platformPharmacySnapshots[pharmacyId] ?? null
}

export function buildPlatformReservationsCsv(rows, investigations) {
  const header = [
    'Reservation ID',
    'Customer ID',
    'Pharmacy ID',
    'Requested At',
    'Response At',
    'Reservation Status',
    'Investigation Status',
    'Issue Priority',
    'City',
    'State',
  ]
  const lines = rows.map((row) => {
    const inv = getInvestigationForReservation(investigations, row.id)
    return [
      row.code,
      row.customerId,
      row.pharmacyId,
      row.createdAt,
      row.pharmacyRespondedAt ?? '',
      row.status,
      inv?.status ?? 'NONE',
      inv?.priority ?? '',
      row.city,
      row.state,
    ]
      .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
      .join(',')
  })
  return [header.join(','), ...lines].join('\n')
}

export function hasOpenInvestigation(investigations, reservationId) {
  const inv = getInvestigationForReservation(investigations, reservationId)
  return inv ? isOpenInvestigationStatus(inv.status) : false
}
