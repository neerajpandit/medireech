import { getBatchExpiryStatus, getBatchPresentationStatus } from './batchPresentation.js'
import { sortBatchesFefo } from './batchFefo.js'

export function filterMedicineBatches(rows, { searchQuery, batchStatus, expiryStatus }) {
  const query = searchQuery.trim().toLowerCase()

  return rows.filter((row) => {
    const presentation = row.presentationStatus ?? getBatchPresentationStatus(row)
    const expiry = row.expiryStatus ?? getBatchExpiryStatus(row)

    if (batchStatus && presentation !== batchStatus) return false
    if (expiryStatus && expiry !== expiryStatus) return false

    if (!query) return true
    return row.batchNumber.toLowerCase().includes(query)
  })
}

export function sortMedicineBatches(rows, sortKey, sortDirection = 'asc', now = Date.now()) {
  if (sortKey === 'fefo') {
    const sorted = sortBatchesFefo(rows, now)
    return sortDirection === 'desc' ? [...sorted].reverse() : sorted
  }

  const factor = sortDirection === 'desc' ? -1 : 1
  const copy = [...rows]

  copy.sort((left, right) => {
    if (sortKey === 'expiryDate') {
      return (new Date(left.expiryDate) - new Date(right.expiryDate)) * factor
    }
    if (sortKey === 'receivedDate') {
      const leftDate = left.receivedDate ? new Date(left.receivedDate).getTime() : 0
      const rightDate = right.receivedDate ? new Date(right.receivedDate).getTime() : 0
      return (leftDate - rightDate) * factor
    }
    if (sortKey === 'availableQuantity') {
      return (left.availableQuantity - right.availableQuantity) * factor
    }
    if (sortKey === 'physicalQuantity') {
      return (left.physicalQuantity - right.physicalQuantity) * factor
    }
    return left.batchNumber.localeCompare(right.batchNumber) * factor
  })

  return copy
}

export function paginateBatchRows(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return {
    page: safePage,
    pageCount,
    rows: rows.slice(start, start + pageSize),
  }
}
