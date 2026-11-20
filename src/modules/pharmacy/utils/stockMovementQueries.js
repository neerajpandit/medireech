import { MOVEMENT_TYPE_LABELS } from '../../../constants/stockMovements.js'

function parseDayStart(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export function buildMovementKpis(movements) {
  let stockIn = 0
  let stockOut = 0
  let adjustmentCount = 0
  let latestDate = null

  for (const movement of movements) {
    if (movement.direction === 'IN') stockIn += movement.quantity
    if (movement.direction === 'OUT') stockOut += movement.quantity
    if (['DAMAGE', 'STOCK_LOSS', 'STOCK_FOUND', 'STOCK_CORRECTION'].includes(movement.movementType)) {
      adjustmentCount += 1
    }
    const at = new Date(movement.movementDate).getTime()
    if (!latestDate || at > latestDate) latestDate = movement.movementDate
  }

  return { stockIn, stockOut, adjustmentCount, latestDate }
}

export function enrichMovementRow(movement, { medicineById, batchById }) {
  const medicine = medicineById[movement.medicineId]
  const batch = batchById[movement.batchId]
  return {
    ...movement,
    medicineName: medicine?.name ?? 'Unknown medicine',
    batchNumber: batch?.batchNumber ?? '—',
    movementLabel: MOVEMENT_TYPE_LABELS[movement.movementType] ?? movement.movementType,
    referenceLabel:
      movement.referenceType && movement.referenceId
        ? `${movement.referenceType} ${movement.referenceId}`
        : null,
  }
}

export function filterMovements(rows, filters = {}) {
  const { searchQuery = '', movementType, direction, dateFrom, dateTo, performedBy } = filters
  const query = searchQuery.trim().toLowerCase()
  const fromMs = parseDayStart(dateFrom)
  const toMs = parseDayStart(dateTo)
  const toEndMs = toMs != null ? toMs + 86400000 - 1 : null

  return rows.filter((row) => {
    if (movementType && row.movementType !== movementType) return false
    if (direction && row.direction !== direction) return false
    if (performedBy && !(row.performedBy ?? '').toLowerCase().includes(performedBy.trim().toLowerCase())) {
      return false
    }

    const at = new Date(row.movementDate).getTime()
    if (fromMs != null && at < fromMs) return false
    if (toEndMs != null && at > toEndMs) return false

    if (!query) return true
    const haystack = [row.medicineName, row.batchNumber, row.reason, row.movementLabel, row.performedBy]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortMovements(rows, sortKey, sortDirection = 'desc') {
  const factor = sortDirection === 'asc' ? 1 : -1
  const copy = [...rows]
  copy.sort((left, right) => {
    if (sortKey === 'movementDate') {
      return (new Date(left.movementDate) - new Date(right.movementDate)) * factor
    }
    if (sortKey === 'quantity') return (left.quantity - right.quantity) * factor
    if (sortKey === 'medicine') return left.medicineName.localeCompare(right.medicineName) * factor
    return left.movementLabel.localeCompare(right.movementLabel) * factor
  })
  return copy
}

export function paginateMovements(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return { page: safePage, pageCount, rows: rows.slice(start, start + pageSize) }
}
