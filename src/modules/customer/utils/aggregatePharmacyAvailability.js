/**
 * Merges per-medicine availability rows (same pharmacy shape as nearby discovery API).
 */
export function aggregatePharmacyAvailability(perMedicineResults) {
  const cartSize = perMedicineResults.length
  if (cartSize === 0) return []

  const byPharmacy = new Map()

  perMedicineResults.forEach(({ medicineId, medicineName, pharmacies }) => {
    ;(pharmacies || []).forEach((row) => {
      const pharmacyId = row.pharmacyId
      if (!pharmacyId) return

      if (!byPharmacy.has(pharmacyId)) {
        byPharmacy.set(pharmacyId, {
          pharmacyId,
          pharmacyName: row.pharmacyName,
          address: row.address,
          distanceKm: row.distanceKm,
          openingHours: row.openingHours,
          phone: row.phone,
          lines: [],
        })
      }

      const entry = byPharmacy.get(pharmacyId)
      entry.distanceKm = Math.min(entry.distanceKm ?? row.distanceKm, row.distanceKm)
      entry.lines.push({
        medicineId,
        medicineName,
        availableQuantity: row.availableQuantity,
        lowestUnitPrice: row.lowestUnitPrice,
        mrp: row.mrp,
        discountPercentage: row.discountPercentage,
        lowestUnitPriceNote: row.lowestUnitPriceNote,
        isAvailable: row.isAvailable,
      })
    })
  })

  return Array.from(byPharmacy.values())
    .map((entry) => {
      const matchedCount = entry.lines.length
      const fullMatch = matchedCount === cartSize
      const lowestPrices = entry.lines
        .map((line) => line.lowestUnitPrice)
        .filter((price) => price != null && Number.isFinite(price))
      const totalLowestEstimate =
        lowestPrices.length === cartSize && lowestPrices.length > 0
          ? lowestPrices.reduce((sum, price) => sum + price, 0)
          : null

      const discounts = entry.lines
        .map((line) => line.discountPercentage)
        .filter((value) => value != null && Number.isFinite(value) && value > 0)
      const bestDiscountPercentage = discounts.length > 0 ? Math.max(...discounts) : null

      return {
        ...entry,
        matchedCount,
        cartSize,
        fullMatch,
        partialMatch: !fullMatch && matchedCount > 0,
        coverageLabel: `${matchedCount} of ${cartSize} medicines`,
        coveragePercent: cartSize > 0 ? Math.round((matchedCount / cartSize) * 100) : 0,
        totalLowestEstimate,
        bestDiscountPercentage,
      }
    })
    .sort((left, right) => {
      if (left.fullMatch !== right.fullMatch) return left.fullMatch ? -1 : 1
      if (right.matchedCount !== left.matchedCount) return right.matchedCount - left.matchedCount
      return (left.distanceKm ?? 999) - (right.distanceKm ?? 999)
    })
}