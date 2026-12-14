export function computeSaleLineTotal(quantity, unitPrice) {
  const qty = Number(quantity) || 0
  const price = Number(unitPrice) || 0
  return Number((qty * price).toFixed(2))
}

export function computeDiscountFromPercent(subtotal, billDiscountPercent = 0) {
  const sub = Number(subtotal) || 0
  const pct = Math.min(100, Math.max(0, Number(billDiscountPercent) || 0))
  return Number(((sub * pct) / 100).toFixed(2))
}

export function computeSaleBillTotals(lines, billDiscountPercent = 0) {
  const filled = (lines || []).filter((line) => line.inventoryId && Number(line.quantity) > 0)
  const subtotal = filled.reduce(
    (sum, line) => sum + computeSaleLineTotal(line.quantity, line.unitPrice),
    0,
  )
  const discount = Math.min(computeDiscountFromPercent(subtotal, billDiscountPercent), subtotal)
  const grandTotal = Number((subtotal - discount).toFixed(2))
  const percentApplied =
    billDiscountPercent === '' || billDiscountPercent == null
      ? 0
      : Math.min(100, Math.max(0, Number(billDiscountPercent) || 0))

  return {
    lineCount: filled.length,
    subtotal: Number(subtotal.toFixed(2)),
    discountPercent: percentApplied,
    discount,
    grandTotal,
  }
}

export function getInventorySellableQuantity(batches, medicineInventoryId) {
  const now = Date.now()
  return (batches || [])
    .filter((batch) => batch.medicineId === medicineInventoryId && batch.status !== 'INACTIVE')
    .reduce((total, batch) => {
      const reserved = Number(batch.reservedQuantity) || 0
      const physical = Number(batch.physicalQuantity) || 0
      if (batch.expiryDate && new Date(batch.expiryDate).getTime() <= now) return total
      return total + Math.max(physical - reserved, 0)
    }, 0)
}

export function getDefaultUnitPrice(batches, medicineInventoryId) {
  const now = Date.now()
  let best = null

  for (const batch of batches || []) {
    if (batch.medicineId !== medicineInventoryId || batch.status === 'INACTIVE') continue
    const reserved = Number(batch.reservedQuantity) || 0
    const physical = Number(batch.physicalQuantity) || 0
    const sellable = physical - reserved
    if (sellable <= 0) continue
    if (batch.expiryDate && new Date(batch.expiryDate).getTime() <= now) continue

    const expiry = batch.expiryDate ? new Date(batch.expiryDate).getTime() : Number.MAX_SAFE_INTEGER
    if (
      best == null ||
      expiry < best.expiry ||
      (expiry === best.expiry && Number(batch.sellingPrice) < best.price)
    ) {
      best = { price: Number(batch.sellingPrice) || 0, mrp: Number(batch.mrp) || 0, expiry }
    }
  }

  return best ? { unitPrice: best.price, maxMrp: best.mrp } : { unitPrice: '', maxMrp: '' }
}