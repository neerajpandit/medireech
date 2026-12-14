/**
 * Defaults align with backend env: INVENTORY_LOW_STOCK_THRESHOLD, INVENTORY_NEAR_EXPIRY_DAYS.
 */
export const DEFAULT_LOW_STOCK_THRESHOLD = 10
export const INVENTORY_NEAR_EXPIRY_DAYS = 30
export const EXPIRY_WARNING_DAYS = INVENTORY_NEAR_EXPIRY_DAYS
export const EXPIRY_CRITICAL_DAYS = 14

export function getEffectiveLowStockThreshold(medicine) {
  if (medicine?.effectiveLowStockThreshold != null) {
    return medicine.effectiveLowStockThreshold
  }
  if (medicine?.lowStockThreshold != null) {
    return medicine.lowStockThreshold
  }
  return DEFAULT_LOW_STOCK_THRESHOLD
}