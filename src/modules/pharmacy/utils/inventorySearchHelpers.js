/** Stock-level filter (excludes expiry-driven statuses). */
export function getMedicineStockLevel(stockStatus) {
  if (stockStatus === 'OUT_OF_STOCK' || stockStatus === 'EXPIRED') return 'OUT_OF_STOCK'
  if (stockStatus === 'LOW_STOCK') return 'LOW_STOCK'
  return 'IN_STOCK'
}

export function findPharmacySkuDuplicate(medicines, pharmacySku, excludeMedicineId) {
  const normalized = pharmacySku?.trim().toLowerCase()
  if (!normalized) return null
  return (
    medicines.find(
      (medicine) =>
        medicine.id !== excludeMedicineId &&
        medicine.pharmacySku?.trim().toLowerCase() === normalized,
    ) ?? null
  )
}
