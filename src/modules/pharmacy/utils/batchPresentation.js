<<<<<<< HEAD
/** Batch-level expiry bands (IM-4). Medicine-level tiers may differ until IM-9. */
export const BATCH_EXPIRY_NEAR_DAYS = 90
export const BATCH_EXPIRY_CRITICAL_DAYS = 30
=======
import { EXPIRY_CRITICAL_DAYS, INVENTORY_NEAR_EXPIRY_DAYS } from '../../../config/inventory.js'

/** Batch-level wider "near" band for presentation; platform near-expiry filter uses INVENTORY_NEAR_EXPIRY_DAYS. */
export const BATCH_EXPIRY_NEAR_DAYS = INVENTORY_NEAR_EXPIRY_DAYS
export const BATCH_EXPIRY_CRITICAL_DAYS = EXPIRY_CRITICAL_DAYS
export const BATCH_NEAR_EXPIRY_DAYS = INVENTORY_NEAR_EXPIRY_DAYS
>>>>>>> origin/feature/frontend-integration

function startOfDayMs(value) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export function batchDaysUntil(dateValue, now = Date.now()) {
  const target = startOfDayMs(dateValue)
  const today = startOfDayMs(now)
  return Math.round((target - today) / 86400000)
}

export function isBatchExpiredByDate(batch, now = Date.now()) {
  return batchDaysUntil(batch.expiryDate, now) < 0
}

export function getBatchAvailableQuantityLocal(batch, now = Date.now()) {
  if (isBatchExpiredByDate(batch, now)) return 0
  const quarantined = batch.quarantinedQuantity ?? 0
  return Math.max(0, (batch.physicalQuantity ?? 0) - (batch.reservedQuantity ?? 0) - quarantined)
}

export function getBatchExpiryStatus(batch, now = Date.now()) {
  const days = batchDaysUntil(batch.expiryDate, now)
  if (days < 0) return 'EXPIRED'
  if (days <= BATCH_EXPIRY_CRITICAL_DAYS) return 'CRITICAL_EXPIRY'
  if (days <= BATCH_EXPIRY_NEAR_DAYS) return 'NEAR_EXPIRY'
  return 'NORMAL'
}

export function getBatchPresentationStatus(batch, now = Date.now()) {
  if (isBatchExpiredByDate(batch, now) || batch.status === 'EXPIRED') return 'EXPIRED'

  const quarantined = batch.quarantinedQuantity ?? 0
  const available = getBatchAvailableQuantityLocal(batch, now)

  if (quarantined > 0 && available === 0) return 'QUARANTINED'
  if (available === 0) return 'OUT_OF_STOCK'

  const expiryStatus = getBatchExpiryStatus(batch, now)
  if (expiryStatus === 'CRITICAL_EXPIRY') return 'CRITICAL_EXPIRY'
  if (expiryStatus === 'NEAR_EXPIRY') return 'NEAR_EXPIRY'
  return 'ACTIVE'
}
