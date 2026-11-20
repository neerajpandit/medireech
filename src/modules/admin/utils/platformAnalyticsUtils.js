import { filterByDateRange } from './platformReservationQueries'
import { calculateSupportKpis } from './supportTicketQueries'

export function resolveAnalyticsDateRange(preset, customStart, customEnd) {
  if (!preset || preset === 'all') return null
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  if (preset === 'last7') {
    const start = new Date(end)
    start.setDate(start.getDate() - 7)
    start.setHours(0, 0, 0, 0)
    return { start, end }
  }
  if (preset === 'last30') {
    const start = new Date(end)
    start.setDate(start.getDate() - 30)
    start.setHours(0, 0, 0, 0)
    return { start, end }
  }
  if (preset === 'last90') {
    const start = new Date(end)
    start.setDate(start.getDate() - 90)
    start.setHours(0, 0, 0, 0)
    return { start, end }
  }
  if (preset === 'thisYear') {
    const start = new Date(end.getFullYear(), 0, 1)
    start.setHours(0, 0, 0, 0)
    return { start, end }
  }
  if (preset === 'custom' && customStart && customEnd) {
    const start = new Date(customStart)
    start.setHours(0, 0, 0, 0)
    const endCustom = new Date(customEnd)
    endCustom.setHours(23, 59, 59, 999)
    return { start, end: endCustom }
  }
  return null
}

export function countByField(rows, field) {
  return rows.reduce((acc, row) => {
    const key = row[field] ?? 'UNKNOWN'
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {})
}

export function toChartPairs(counts, labelMap = {}) {
  return Object.entries(counts).map(([key, value]) => ({
    name: labelMap[key] ?? key,
    value,
  }))
}

export function reservationsTrendByDay(reservations, range) {
  const scoped = filterByDateRange(reservations, range, 'createdAt')
  const buckets = {}
  scoped.forEach((row) => {
    const day = row.createdAt.slice(0, 10)
    buckets[day] = (buckets[day] ?? 0) + 1
  })
  return Object.entries(buckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, reservations]) => ({ date, reservations }))
}

export function registrationsTrendByDay(customers, range, dateField = 'registeredAt') {
  const scoped = filterByDateRange(customers, range, dateField)
  const buckets = {}
  scoped.forEach((row) => {
    const raw = row[dateField] ?? row.createdAt
    if (!raw) return
    const day = raw.slice(0, 10)
    buckets[day] = (buckets[day] ?? 0) + 1
  })
  return Object.entries(buckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, registrations]) => ({ date, registrations }))
}

export function supportCategoryCounts(tickets, range) {
  const scoped = filterByDateRange(tickets, range, 'createdAt')
  return toChartPairs(countByField(scoped, 'category'))
}

export function serviceAreaPharmacyCounts(areas, pharmacyLinksByAreaId) {
  return areas.map((area) => ({
    name: area.name,
    pharmacies: (pharmacyLinksByAreaId[area.id] ?? []).length,
  }))
}

export function openSupportCount(tickets) {
  return calculateSupportKpis(tickets, null).open
}
