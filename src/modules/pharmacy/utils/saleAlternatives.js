import { getInventorySellableQuantity } from './offlineSaleCalculations'

const norm = (value) => typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/g, ' ') : ''

// Only compare complete, explicitly recorded ingredient/strength pairs.
function compositionKey(row) {
  if (Array.isArray(row.compositions) && row.compositions.length) {
    const parts = row.compositions.map((item) => {
      const name = norm(item.ingredientName)
      const strength = String(item.strength ?? '').trim()
      const unit = norm(item.unit)
      return name && strength && unit ? `${name}|${strength}|${unit}` : ''
    })
    return parts.every(Boolean) ? parts.sort().join(' + ') : ''
  }
  // A plain generic name alone is not sufficient to establish a match.
  const composition = norm(row.verifiedComposition)
  return composition && norm(row.strength) ? `${composition}|${norm(row.strength)}` : ''
}

export function findSaleAlternatives(reference, medicines, batches) {
  if (!reference) return []
  const composition = compositionKey(reference)
  const form = norm(reference.dosageForm)
  const route = norm(reference.routeOfAdministration)
  if (!composition || !form || !route) return []
  const now = Date.now()
  return (medicines || []).filter((row) => row.id !== reference.id && row.isActive !== false &&
    compositionKey(row) === composition && norm(row.dosageForm) === form &&
    norm(row.routeOfAdministration) === route && getInventorySellableQuantity(batches, row.id) > 0
  ).map((row) => {
    // Show the margin of the next sellable FEFO batch, not an average.
    const batch = (batches || []).filter((b) => b.medicineId === row.id && b.status !== 'INACTIVE' &&
      Number(b.physicalQuantity) > Number(b.reservedQuantity || 0) &&
      (!b.expiryDate || new Date(b.expiryDate).getTime() > now))
      .sort((a, b) => (a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity) -
        (b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity) || Number(a.sellingPrice) - Number(b.sellingPrice))[0]
    const price = Number(batch?.sellingPrice)
    const cost = Number(batch?.purchasePrice)
    const margin = batch && batch.purchasePrice != null && batch.sellingPrice != null && cost > 0 && price > 0
      ? { profit: price - cost, percent: (price - cost) / price * 100 } : null
    return { ...row, sellable: getInventorySellableQuantity(batches, row.id), margin }
  }).sort((a, b) => (b.margin?.percent ?? -Infinity) - (a.margin?.percent ?? -Infinity))
}
