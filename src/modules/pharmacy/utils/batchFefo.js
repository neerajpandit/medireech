import { getBatchAvailableQuantityLocal, isBatchExpiredByDate } from './batchPresentation.js'

/**
 * FEFO: valid batches with available stock first (earliest expiry), then zero-available valid,
 * then expired at the bottom.
 */
export function sortBatchesFefo(batches, now = Date.now()) {
  const copy = [...batches]

  const rank = (batch) => {
    const expired = isBatchExpiredByDate(batch, now)
    const available = getBatchAvailableQuantityLocal(batch, now)
    if (expired) return 3
    if (available <= 0) return 2
    return 1
  }

  copy.sort((left, right) => {
    const rankDiff = rank(left) - rank(right)
    if (rankDiff !== 0) return rankDiff

    const leftExpiry = new Date(left.expiryDate).getTime()
    const rightExpiry = new Date(right.expiryDate).getTime()
    if (leftExpiry !== rightExpiry) return leftExpiry - rightExpiry

    const leftReceived = left.receivedDate ? new Date(left.receivedDate).getTime() : 0
    const rightReceived = right.receivedDate ? new Date(right.receivedDate).getTime() : 0
    return leftReceived - rightReceived
  })

  return copy
}
