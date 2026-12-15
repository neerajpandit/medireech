import { BATCH_STATUS, STOCK_STATUS } from '../../../constants/inventoryStatus'
import {
<<<<<<< HEAD
=======
  DEFAULT_LOW_STOCK_THRESHOLD,
  EXPIRY_CRITICAL_DAYS,
  EXPIRY_WARNING_DAYS,
  getEffectiveLowStockThreshold,
} from '../../../config/inventory.js'
import {
>>>>>>> origin/feature/frontend-integration
  getBatchExpiryStatus,
  getBatchPresentationStatus,
} from './batchPresentation'

<<<<<<< HEAD
/** Near-expiry window (IM-9 may replace with configurable tiers). */
export const EXPIRY_WARNING_DAYS = 60
/** Critical expiry window within near-expiry band. */
export const EXPIRY_CRITICAL_DAYS = 30
=======
export { DEFAULT_LOW_STOCK_THRESHOLD, EXPIRY_CRITICAL_DAYS, EXPIRY_WARNING_DAYS }
>>>>>>> origin/feature/frontend-integration

function startOfDayMs(value) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export function daysUntil(dateValue, now = Date.now()) {
  const target = startOfDayMs(dateValue)
  const today = startOfDayMs(now)
  return Math.round((target - today) / 86400000)
}

export function isBatchExpired(batch, now = Date.now()) {
  return daysUntil(batch.expiryDate, now) < 0
}

export function getBatchAvailableQuantity(batch, now = Date.now()) {
  if (isBatchExpired(batch, now)) return 0
  const quarantined = batch.quarantinedQuantity ?? 0
  return Math.max(0, batch.physicalQuantity - batch.reservedQuantity - quarantined)
}

export function resolveBatchStatus(batch, now = Date.now()) {
  if (isBatchExpired(batch, now)) return 'EXPIRED'
  const available = getBatchAvailableQuantity(batch, now)
  if (available === 0) return 'DEPLETED'
  return batch.status === 'EXPIRED' ? 'EXPIRED' : 'ACTIVE'
}

export function getBatchesForMedicine(medicineId, batches) {
  return batches.filter((batch) => batch.medicineId === medicineId)
}

export function getValidBatchesForMedicine(medicineId, batches, now = Date.now()) {
  return getBatchesForMedicine(medicineId, batches).filter((batch) => !isBatchExpired(batch, now))
}

export function getMedicinePhysicalTotal(medicineId, batches) {
  return getBatchesForMedicine(medicineId, batches).reduce((sum, batch) => sum + batch.physicalQuantity, 0)
}

export function getMedicineReservedTotal(medicineId, batches) {
  return getBatchesForMedicine(medicineId, batches).reduce((sum, batch) => sum + batch.reservedQuantity, 0)
}

export function getMedicineQuarantinedTotal(medicineId, batches) {
  return getBatchesForMedicine(medicineId, batches).reduce(
    (sum, batch) => sum + (batch.quarantinedQuantity ?? 0),
    0,
  )
}

export function medicineHasQuarantineData(medicineId, batches) {
  return getBatchesForMedicine(medicineId, batches).some((batch) => batch.quarantinedQuantity != null)
}

export function getMedicineExpiryStatus(medicine, batches, now = Date.now()) {
  const medicineBatches = getBatchesForMedicine(medicine.id, batches)
  if (!medicineBatches.length) return 'NORMAL'
  if (medicineBatches.every((batch) => isBatchExpired(batch, now))) return 'EXPIRED'

  const nearest = getNearestExpiry(medicine.id, batches, now)
  if (!nearest) {
    const anyExpired = medicineBatches.some((batch) => isBatchExpired(batch, now))
    return anyExpired ? 'EXPIRED' : 'NORMAL'
  }

  const days = daysUntil(nearest, now)
  if (days < 0) return 'EXPIRED'
  if (days <= EXPIRY_CRITICAL_DAYS) return 'CRITICAL_EXPIRY'
  if (days <= EXPIRY_WARNING_DAYS) return 'NEAR_EXPIRY'
  return 'NORMAL'
}

export function getMedicineAvailableStock(medicineId, batches, now = Date.now()) {
  return getValidBatchesForMedicine(medicineId, batches, now).reduce(
    (sum, batch) => sum + getBatchAvailableQuantity(batch, now),
    0,
  )
}

export function getNearestExpiry(medicineId, batches, now = Date.now()) {
  const valid = getValidBatchesForMedicine(medicineId, batches, now).filter(
    (batch) => getBatchAvailableQuantity(batch, now) > 0,
  )
  if (!valid.length) return null
  return valid.reduce((earliest, batch) =>
    new Date(batch.expiryDate) < new Date(earliest.expiryDate) ? batch : earliest,
  ).expiryDate
}

export function getMedicineStockStatus(medicine, batches, now = Date.now()) {
  const medicineBatches = getBatchesForMedicine(medicine.id, batches)
  const available = getMedicineAvailableStock(medicine.id, batches, now)

  if (medicineBatches.length === 0) return 'OUT_OF_STOCK'

  const allExpired = medicineBatches.every((batch) => isBatchExpired(batch, now))
  if (available === 0 && allExpired) return 'EXPIRED'
  if (available === 0) return 'OUT_OF_STOCK'

  const expiryStatus = getMedicineExpiryStatus(medicine, batches, now)
  if (expiryStatus === 'EXPIRED') return 'EXPIRED'
  if (expiryStatus === 'CRITICAL_EXPIRY') return 'CRITICAL_EXPIRY'
  if (expiryStatus === 'NEAR_EXPIRY') return 'NEAR_EXPIRY'
<<<<<<< HEAD
  if (available <= medicine.lowStockThreshold) return 'LOW_STOCK'
=======
  if (available <= getEffectiveLowStockThreshold(medicine)) return 'LOW_STOCK'
>>>>>>> origin/feature/frontend-integration
  return 'IN_STOCK'
}

export function getMedicineSellingPriceRange(medicineId, batches, now = Date.now()) {
  let prices = getValidBatchesForMedicine(medicineId, batches, now).map((batch) => batch.sellingPrice)
  if (!prices.length) {
    prices = getBatchesForMedicine(medicineId, batches).map((batch) => batch.sellingPrice)
  }
  if (!prices.length) return null
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

export function countTotalBatches(batches) {
  return batches.length
}

export function countLowStockMedicines(medicines, batches, now = Date.now()) {
  return medicines.filter((medicine) => getMedicineStockStatus(medicine, batches, now) === 'LOW_STOCK').length
}

export function countOutOfStockMedicines(medicines, batches, now = Date.now()) {
  return medicines.filter((medicine) => {
    const status = getMedicineStockStatus(medicine, batches, now)
    return status === 'OUT_OF_STOCK' || status === 'EXPIRED'
  }).length
}

export function countExpiringSoonMedicines(medicines, batches, now = Date.now()) {
  return medicines.filter((medicine) => {
    const status = getMedicineStockStatus(medicine, batches, now)
    return status === 'NEAR_EXPIRY' || status === 'CRITICAL_EXPIRY'
  }).length
}

export function buildInventoryKpis(medicines, batches, now = Date.now()) {
  return {
    totalMedicines: medicines.length,
    totalBatches: countTotalBatches(batches),
    lowStock: countLowStockMedicines(medicines, batches, now),
    outOfStock: countOutOfStockMedicines(medicines, batches, now),
    expiringSoon: countExpiringSoonMedicines(medicines, batches, now),
  }
}

export function buildLowStockAlerts(medicines, batches, now = Date.now()) {
  return medicines
    .flatMap((medicine) => {
      const status = getMedicineStockStatus(medicine, batches, now)
      if (status !== 'LOW_STOCK') return []
      const available = getMedicineAvailableStock(medicine.id, batches, now)
      return [
        {
          medicineId: medicine.id,
          medicineName: medicine.name,
          batchNumber: null,
          quantity: available,
          expiryDate: getNearestExpiry(medicine.id, batches, now),
          kind: 'low_stock',
        },
      ]
    })
    .slice(0, 6)
}

export function buildExpiringSoonAlerts(medicines, batches, now = Date.now()) {
  const alerts = []
  for (const medicine of medicines) {
    for (const batch of getValidBatchesForMedicine(medicine.id, batches, now)) {
      const remainingDays = daysUntil(batch.expiryDate, now)
      if (remainingDays >= 0 && remainingDays <= EXPIRY_WARNING_DAYS) {
        alerts.push({
          medicineId: medicine.id,
          medicineName: medicine.name,
          batchNumber: batch.batchNumber,
          quantity: getBatchAvailableQuantity(batch, now),
          expiryDate: batch.expiryDate,
          kind: 'expiring_soon',
          daysLeft: remainingDays,
        })
      }
    }
  }
  return alerts.sort((left, right) => new Date(left.expiryDate) - new Date(right.expiryDate)).slice(0, 6)
}

export function buildExpiredBatchAlerts(medicines, batches, now = Date.now()) {
  const byId = Object.fromEntries(medicines.map((medicine) => [medicine.id, medicine.name]))
  return batches
    .filter((batch) => isBatchExpired(batch, now))
    .map((batch) => ({
      medicineId: batch.medicineId,
      medicineName: byId[batch.medicineId] ?? 'Unknown',
      batchNumber: batch.batchNumber,
      quantity: batch.physicalQuantity,
      expiryDate: batch.expiryDate,
      kind: 'expired',
    }))
    .sort((left, right) => new Date(left.expiryDate) - new Date(right.expiryDate))
    .slice(0, 6)
}

export function enrichMedicineRow(medicine, batches, now = Date.now()) {
  const medicineBatches = getBatchesForMedicine(medicine.id, batches)
  const available = getMedicineAvailableStock(medicine.id, batches, now)
  const stockStatus = getMedicineStockStatus(medicine, batches, now)
  const sellingPriceRange = getMedicineSellingPriceRange(medicine.id, batches, now)
  const quarantinedTotal = getMedicineQuarantinedTotal(medicine.id, batches)
  const hasQuarantineData = medicineHasQuarantineData(medicine.id, batches)

  return {
    ...medicine,
    batchCount: medicineBatches.length,
    physicalStock: getMedicinePhysicalTotal(medicine.id, batches),
    reservedStock: getMedicineReservedTotal(medicine.id, batches),
    quarantinedStock: hasQuarantineData ? quarantinedTotal : null,
    availableStock: available,
    stockStatus,
    expiryStatus: getMedicineExpiryStatus(medicine, batches, now),
    nearestExpiry: getNearestExpiry(medicine.id, batches, now),
    sellingPriceRange,
  }
}

export function enrichBatchRow(batch, now = Date.now()) {
  const presentationStatus = getBatchPresentationStatus(batch, now)
  return {
    ...batch,
    availableQuantity: getBatchAvailableQuantity(batch, now),
    resolvedStatus: resolveBatchStatus(batch, now),
    presentationStatus,
    expiryStatus: getBatchExpiryStatus(batch, now),
    displayStatus: presentationStatus,
  }
}

export function stockStatusLabel(status) {
  return STOCK_STATUS[status]?.label ?? status
}

export function batchStatusLabel(status) {
  return BATCH_STATUS[status]?.label ?? status
}
