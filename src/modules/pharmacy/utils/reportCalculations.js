import {
  daysUntil,
  enrichBatchRow,
  enrichMedicineRow,
  getBatchAvailableQuantity,
  getMedicineAvailableStock,
  getMedicinePhysicalTotal,
  getMedicineReservedTotal,
  getMedicineStockStatus,
  isBatchExpired,
} from './inventoryCalculations'

export const DATE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 days' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'thisMonth', label: 'This month' },
  { value: 'lastMonth', label: 'Last month' },
  { value: 'custom', label: 'Custom range' },
]

function startOfDay(date) {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function endOfDay(date) {
  const copy = new Date(date)
  copy.setHours(23, 59, 59, 999)
  return copy
}

export function resolveDateRange(preset, customStart, customEnd, now = new Date()) {
  if (preset === 'custom') {
    if (!customStart || !customEnd) return null
    return { start: startOfDay(new Date(customStart)), end: endOfDay(new Date(customEnd)) }
  }

  const end = endOfDay(now)
  let start = startOfDay(now)

  if (preset === 'today') return { start, end }
  if (preset === 'last7') {
    start = startOfDay(now)
    start.setDate(start.getDate() - 6)
    return { start, end }
  }
  if (preset === 'last30') {
    start = startOfDay(now)
    start.setDate(start.getDate() - 29)
    return { start, end }
  }
  if (preset === 'thisMonth') {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
    return { start: startOfDay(start), end }
  }
  if (preset === 'lastMonth') {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth(), 0)
    return { start: startOfDay(start), end: endOfDay(lastDay) }
  }

  return { start, end }
}

export function getPreviousPeriodRange(range) {
  if (!range) return null
  const durationMs = range.end.getTime() - range.start.getTime()
  const end = new Date(range.start.getTime() - 1)
  const start = new Date(end.getTime() - durationMs)
  return { start, end }
}

export function isWithinRange(isoDate, range) {
  if (!range || !isoDate) return false
  const time = new Date(isoDate).getTime()
  return time >= range.start.getTime() && time <= range.end.getTime()
}

export function filterReservationsByRange(reservations, range) {
  if (!range) return []
  return reservations.filter((reservation) => isWithinRange(reservation.requestedAt, range))
}

export function filterEligibleReservations(reservations) {
  return reservations.filter((reservation) => reservation.status !== 'CANCELLED')
}

export function safeRate(numerator, denominator) {
  if (!denominator || denominator <= 0) return null
  return (numerator / denominator) * 100
}

export function formatRate(value) {
  if (value === null || Number.isNaN(value)) return null
  return `${value.toFixed(1)}%`
}

export function comparePeriodCount(current, previous) {
  if (!previous || previous <= 0) {
    return { label: 'Prior period unavailable', delta: null }
  }
  const delta = current - previous
  const sign = delta > 0 ? '+' : ''
  return { label: `${sign}${delta} vs prior period`, delta }
}

export function countByStatus(reservations) {
  return reservations.reduce((counts, reservation) => {
    counts[reservation.status] = (counts[reservation.status] ?? 0) + 1
    return counts
  }, {})
}

export function countConfirmedReservations(reservations) {
  return reservations.filter((reservation) =>
    ['CONFIRMED', 'READY_FOR_PICKUP', 'COLLECTED'].includes(reservation.status),
  ).length
}

export function countCollectedReservations(reservations) {
  return reservations.filter((reservation) => reservation.status === 'COLLECTED').length
}

export function computeReservationRates(reservations) {
  const eligible = filterEligibleReservations(reservations)
  const confirmed = eligible.filter((reservation) =>
    ['CONFIRMED', 'READY_FOR_PICKUP', 'COLLECTED'].includes(reservation.status),
  ).length
  const rejected = eligible.filter((reservation) => reservation.status === 'REJECTED').length
  const expired = eligible.filter((reservation) => reservation.status === 'EXPIRED').length
  const collected = countCollectedReservations(eligible)
  const denominator = eligible.length

  return {
    acceptanceRate: safeRate(confirmed, denominator),
    rejectionRate: safeRate(rejected, denominator),
    expirationRate: safeRate(expired, denominator),
    pickupCompletionRate: safeRate(collected, confirmed),
    eligibleCount: denominator,
    confirmedCount: confirmed,
  }
}

export function averageResponseTimeMinutes(reservations) {
  const times = reservations
    .map((reservation) => reservation.responseTimeMinutes)
    .filter((value) => typeof value === 'number' && !Number.isNaN(value))
  if (!times.length) return null
  return Math.round(times.reduce((sum, value) => sum + value, 0) / times.length)
}

export function chooseTrendBucket(range) {
  if (!range) return 'day'
  const days = Math.ceil((range.end - range.start) / 86400000)
  if (days <= 14) return 'day'
  if (days <= 90) return 'week'
  return 'month'
}

function bucketKey(date, bucket) {
  const value = new Date(date)
  if (bucket === 'day') return value.toISOString().slice(0, 10)
  if (bucket === 'week') {
    const day = value.getDay()
    const diff = value.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(value)
    monday.setDate(diff)
    return monday.toISOString().slice(0, 10)
  }
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`
}

function bucketLabel(key, bucket) {
  if (bucket === 'month') {
    const [year, month] = key.split('-')
    return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    })
  }
  return new Date(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function aggregateReservationTrend(reservations, range) {
  const bucket = chooseTrendBucket(range)
  const counts = new Map()

  for (const reservation of reservations) {
    const key = bucketKey(reservation.requestedAt, bucket)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  return [...counts.entries()]
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([key, count]) => ({
      key,
      label: bucketLabel(key, bucket),
      reservations: count,
    }))
}

export function aggregateStatusDistribution(reservations) {
  const labels = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    READY_FOR_PICKUP: 'Ready for pickup',
    COLLECTED: 'Collected',
    REJECTED: 'Rejected',
    EXPIRED: 'Expired',
    CANCELLED: 'Cancelled',
  }

  const counts = countByStatus(reservations)
  return Object.entries(labels)
    .map(([status, name]) => ({ status, name, value: counts[status] ?? 0 }))
    .filter((entry) => entry.value > 0)
}

export function aggregateMedicineDemand(reservations, limit = 8) {
  const totals = new Map()
  for (const reservation of reservations) {
    for (const medicine of reservation.medicines) {
      totals.set(medicine.name, (totals.get(medicine.name) ?? 0) + (medicine.quantity ?? 0))
    }
  }
  return [...totals.entries()]
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((left, right) => right.quantity - left.quantity)
    .slice(0, limit)
}

export function aggregateResponseTimeTrend(reservations, range) {
  const bucket = chooseTrendBucket(range)
  const buckets = new Map()

  for (const reservation of reservations) {
    if (reservation.responseTimeMinutes === null) continue
    const key = bucketKey(reservation.requestedAt, bucket)
    const current = buckets.get(key) ?? { total: 0, count: 0 }
    current.total += reservation.responseTimeMinutes
    current.count += 1
    buckets.set(key, current)
  }

  return [...buckets.entries()]
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([key, value]) => ({
      key,
      label: bucketLabel(key, bucket),
      minutes: value.count ? Math.round(value.total / value.count) : 0,
    }))
}

export function filterReservationsForReports(reservations, { status, medicineName, searchQuery }) {
  const query = searchQuery?.trim().toLowerCase() ?? ''
  return reservations.filter((reservation) => {
    if (status && reservation.status !== status) return false
    if (medicineName && !reservation.medicines.some((medicine) => medicine.name === medicineName)) {
      return false
    }
    if (query) {
      const matchesCode = reservation.code.toLowerCase().includes(query)
      const matchesCustomer = reservation.customer.name.toLowerCase().includes(query)
      if (!matchesCode && !matchesCustomer) return false
    }
    return true
  })
}

export function buildInventoryRows(medicines, batches, { stockStatus, medicineQuery, expiryRange }, now = Date.now()) {
  let rows = medicines.map((medicine) => enrichMedicineRow(medicine, batches, now))

  if (stockStatus) {
    rows = rows.filter((row) => row.stockStatus === stockStatus)
  }

  if (medicineQuery?.trim()) {
    const query = medicineQuery.trim().toLowerCase()
    rows = rows.filter((row) =>
      [row.name, row.brand, row.composition].join(' ').toLowerCase().includes(query),
    )
  }

  if (expiryRange === 'expired') {
    rows = rows.filter((row) => row.stockStatus === 'EXPIRED')
  }

  return rows
}

export function computeInventoryHealthKpis(medicines, batches, now = Date.now()) {
  let physical = 0
  let reserved = 0
  let available = 0
  let lowStock = 0
  let outOfStock = 0

  for (const medicine of medicines) {
    physical += getMedicinePhysicalTotal(medicine.id, batches)
    reserved += getMedicineReservedTotal(medicine.id, batches)
    available += getMedicineAvailableStock(medicine.id, batches, now)
    const status = getMedicineStockStatus(medicine, batches, now)
    if (status === 'LOW_STOCK') lowStock += 1
    if (status === 'OUT_OF_STOCK' || status === 'EXPIRED') outOfStock += 1
  }

  return {
    totalMedicines: medicines.length,
    totalBatches: batches.length,
    totalPhysical: physical,
    totalReserved: reserved,
    totalAvailable: available,
    lowStockMedicines: lowStock,
    outOfStockMedicines: outOfStock,
  }
}

export function computeExpiryBuckets(batches, now = Date.now()) {
  let within30 = 0
  let within60 = 0
  let within90 = 0
  let expiredCount = 0
  let expiredQuantity = 0
  let expiredPurchaseValue = 0

  for (const batch of batches) {
    const days = daysUntil(batch.expiryDate, now)
    if (days < 0) {
      expiredCount += 1
      expiredQuantity += batch.physicalQuantity
      expiredPurchaseValue += batch.physicalQuantity * batch.purchasePrice
      continue
    }
    if (days <= 30) within30 += 1
    if (days <= 60) within60 += 1
    if (days <= 90) within90 += 1
  }

  return {
    within30,
    within60Cumulative: within60,
    within90Cumulative: within90,
    expiredBatches: expiredCount,
    expiredQuantity,
    expiredPurchaseValue,
  }
}

export function computeInventoryValuation(batches, now = Date.now()) {
  let purchaseActive = 0
  let sellingActive = 0
  let expiredPurchase = 0
  let expiredSelling = 0

  for (const batch of batches) {
    const valuePurchase = batch.physicalQuantity * batch.purchasePrice
    const valueSelling = batch.physicalQuantity * batch.sellingPrice
    if (isBatchExpired(batch, now)) {
      expiredPurchase += valuePurchase
      expiredSelling += valueSelling
    } else {
      purchaseActive += valuePurchase
      sellingActive += valueSelling
    }
  }

  return {
    purchaseActive,
    sellingActive,
    expiredPurchase,
    expiredSelling,
  }
}

export function buildExpiryReportRows(medicines, batches, filter, now = Date.now()) {
  const medicineById = Object.fromEntries(medicines.map((medicine) => [medicine.id, medicine]))

  return batches
    .map((batch) => {
      const medicine = medicineById[batch.medicineId]
      const enriched = enrichBatchRow(batch, now)
      const daysLeft = daysUntil(batch.expiryDate, now)
      return {
        medicineName: medicine?.name ?? 'Unknown',
        batchNumber: batch.batchNumber,
        expiryDate: batch.expiryDate,
        daysUntilExpiry: daysLeft,
        physicalQuantity: batch.physicalQuantity,
        reservedQuantity: batch.reservedQuantity,
        availableQuantity: getBatchAvailableQuantity(batch, now),
        estimatedPurchaseValue: batch.physicalQuantity * batch.purchasePrice,
        status: enriched.resolvedStatus,
        isExpired: daysLeft < 0,
      }
    })
    .filter((row) => {
      if (filter === 'expired') return row.isExpired
      if (filter === '30') return !row.isExpired && row.daysUntilExpiry <= 30
      if (filter === '60') return !row.isExpired && row.daysUntilExpiry <= 60
      if (filter === '90') return !row.isExpired && row.daysUntilExpiry <= 90
      return true
    })
    .sort((left, right) => left.daysUntilExpiry - right.daysUntilExpiry)
}

export function extractStockAdjustments(first, medicines, batchesArg) {
  const adjustmentTypes = new Set(['DAMAGE', 'STOCK_LOSS', 'STOCK_FOUND', 'STOCK_CORRECTION'])
  const isMovementList = Array.isArray(first) && first.some((row) => row?.movementType)

  if (isMovementList) {
    const movements = first
    const batches = batchesArg ?? []
    const medicineById = Object.fromEntries(medicines.map((medicine) => [medicine.id, medicine.name]))
    const batchById = Object.fromEntries(batches.map((batch) => [batch.id, batch]))
    return movements
      .filter((movement) => adjustmentTypes.has(movement.movementType))
      .map((movement) => ({
        medicineName: medicineById[movement.medicineId] ?? 'Unknown',
        batchNumber: batchById[movement.batchId]?.batchNumber ?? '—',
        type: movement.movementType,
        quantity: movement.quantity,
        direction: movement.direction,
        reason: movement.reason,
        date: movement.movementDate,
        updatedBy: movement.performedBy ?? 'Pharmacy user (mock)',
      }))
      .sort((left, right) => new Date(right.date) - new Date(left.date))
  }

  const batches = first
  const medicineById = Object.fromEntries(medicines.map((medicine) => [medicine.id, medicine.name]))
  return batches
    .filter((batch) => batch.lastAdjustment)
    .map((batch) => ({
      medicineName: medicineById[batch.medicineId] ?? 'Unknown',
      batchNumber: batch.batchNumber,
      type: batch.lastAdjustment.type === 'add' ? 'STOCK_FOUND' : 'STOCK_LOSS',
      quantity: batch.lastAdjustment.quantity,
      reason: batch.lastAdjustment.reason,
      date: batch.lastAdjustment.at,
      updatedBy: 'Pharmacy user (mock)',
    }))
}

export function aggregateStockDistribution(medicines, batches, now = Date.now()) {
  return medicines.map((medicine) => ({
    name: medicine.name,
    available: getMedicineAvailableStock(medicine.id, batches, now),
  }))
}

export function aggregateBatchExpiryChart(batches, now = Date.now()) {
  const buckets = [
    { label: 'Expired', count: 0 },
    { label: '≤30 days', count: 0 },
    { label: '31–60 days', count: 0 },
    { label: '61–90 days', count: 0 },
    { label: '90+ days', count: 0 },
  ]

  for (const batch of batches) {
    const days = daysUntil(batch.expiryDate, now)
    if (days < 0) buckets[0].count += 1
    else if (days <= 30) buckets[1].count += 1
    else if (days <= 60) buckets[2].count += 1
    else if (days <= 90) buckets[3].count += 1
    else buckets[4].count += 1
  }

  return buckets.map((bucket) => ({ name: bucket.label, batches: bucket.count }))
}

export function aggregateLowStockMedicines(medicines, batches, now = Date.now()) {
  return medicines
    .map((medicine) => ({
      name: medicine.name,
      available: getMedicineAvailableStock(medicine.id, batches, now),
      threshold: medicine.lowStockThreshold,
    }))
    .filter((row) => row.available > 0 && row.available <= row.threshold)
    .sort((left, right) => left.available - right.available)
}
