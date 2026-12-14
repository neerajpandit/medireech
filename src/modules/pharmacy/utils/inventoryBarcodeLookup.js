import { getInventorySellableQuantity } from './offlineSaleCalculations.js'

function normalizeCode(code) {
  return String(code || '')
    .trim()
    .replace(/[\r\n]+/g, '')
}

export function findInventoryByCodeLocal(medicines, batches, rawCode) {
  const code = normalizeCode(rawCode)
  if (!code) return null

  const skuLower = code.toLowerCase()
  const batchUpper = code.toUpperCase()

  const bySku = (medicines || []).find(
    (row) => row.isActive !== false && row.pharmacySku && row.pharmacySku.toLowerCase() === skuLower,
  )
  if (bySku) {
    const sellable = getInventorySellableQuantity(batches, bySku.id)
    if (sellable > 0) {
      return { inventoryId: bySku.id, medicineName: bySku.name, sellableQuantity: sellable, matchedBy: 'sku' }
    }
  }

  const batchMatch = (batches || []).find(
    (batch) => batch.status !== 'INACTIVE' && batch.batchNumber?.toUpperCase() === batchUpper,
  )
  if (batchMatch) {
    const medicine = (medicines || []).find((row) => row.id === batchMatch.medicineId)
    if (!medicine || medicine.isActive === false) return null
    const sellable = getInventorySellableQuantity(batches, medicine.id)
    if (sellable > 0) {
      return {
        inventoryId: medicine.id,
        medicineName: medicine.name,
        sellableQuantity: sellable,
        matchedBy: 'batch',
      }
    }
  }

  return null
}