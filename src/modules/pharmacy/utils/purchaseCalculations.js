/** Intra-state uses CGST+SGST split; inter-state uses IGST. */
export const GST_SUPPLY_TYPES = {
  INTRA_STATE: 'INTRA_STATE',
  INTER_STATE: 'INTER_STATE',
}

export function computePhysicalQuantity(billedQuantity, freeQuantity) {
  const billed = Number(billedQuantity) || 0
  const free = Number(freeQuantity) || 0
  return billed + free
}

/**
 * Purchase line math for manual entry and future invoice/OCR review.
 * Rates are per unit; discount applies on billed qty value only (not free qty).
 */
export function computePurchaseLineAmounts({
  billedQuantity,
  freeQuantity = 0,
  purchaseRate,
  discountPercent = 0,
  gstPercent = 0,
  gstSupplyType = GST_SUPPLY_TYPES.INTRA_STATE,
}) {
  const billed = Math.max(0, Number(billedQuantity) || 0)
  const free = Math.max(0, Number(freeQuantity) || 0)
  const rate = Math.max(0, Number(purchaseRate) || 0)
  const discountPct = Math.min(100, Math.max(0, Number(discountPercent) || 0))
  const gstPct = Math.min(100, Math.max(0, Number(gstPercent) || 0))

  const grossAmount = billed * rate
  const discountAmount = (grossAmount * discountPct) / 100
  const taxableAmount = Math.max(0, grossAmount - discountAmount)
  const gstAmount = (taxableAmount * gstPct) / 100

  let cgst = 0
  let sgst = 0
  let igst = 0

  if (gstSupplyType === GST_SUPPLY_TYPES.INTER_STATE) {
    igst = gstAmount
  } else {
    cgst = gstAmount / 2
    sgst = gstAmount / 2
  }

  const lineTotal = taxableAmount + gstAmount
  const physicalQuantity = computePhysicalQuantity(billed, free)
  const effectivePurchasePerUnit = billed > 0 ? taxableAmount / billed : rate

  return {
    billedQuantity: billed,
    freeQuantity: free,
    physicalQuantity,
    grossAmount,
    discountAmount,
    taxableAmount,
    gstAmount,
    cgst,
    sgst,
    igst,
    lineTotal,
    effectivePurchasePerUnit,
  }
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

/** Aggregate multiple purchase lines plus invoice-level discount fields. */
export function computePurchaseInvoiceTotals(lines, invoiceOptions = {}) {
  const normalizedLines = Array.isArray(lines) ? lines : []
  const lineResults = normalizedLines.map((line) =>
    computePurchaseLineAmounts({
      billedQuantity: line.billedQuantity,
      freeQuantity: line.freeQuantity,
      purchaseRate: line.purchaseRate,
      discountPercent: line.discountPercent,
      gstPercent: line.gstPercent,
      gstSupplyType: line.gstSupplyType ?? invoiceOptions.gstSupplyType ?? GST_SUPPLY_TYPES.INTRA_STATE,
    }),
  )

  const filledLines = lineResults.filter((row) => row.billedQuantity > 0 || row.freeQuantity > 0)
  const totalItems = filledLines.length
  const totalBilledQuantity = lineResults.reduce((sum, row) => sum + row.billedQuantity, 0)
  const totalFreeQuantity = lineResults.reduce((sum, row) => sum + row.freeQuantity, 0)
  const totalQuantity = lineResults.reduce((sum, row) => sum + row.physicalQuantity, 0)
  const grossPurchase = lineResults.reduce((sum, row) => sum + row.grossAmount, 0)
  const itemDiscounts = lineResults.reduce((sum, row) => sum + row.discountAmount, 0)
  const taxableValue = lineResults.reduce((sum, row) => sum + row.taxableAmount, 0)
  const gstTotal = lineResults.reduce((sum, row) => sum + row.gstAmount, 0)
  const cgstTotal = lineResults.reduce((sum, row) => sum + row.cgst, 0)
  const sgstTotal = lineResults.reduce((sum, row) => sum + row.sgst, 0)
  const igstTotal = lineResults.reduce((sum, row) => sum + row.igst, 0)

  const extraDiscount = Math.max(0, Number(invoiceOptions.extraDiscount) || 0)
  const cashDiscountPercent = Math.min(100, Math.max(0, Number(invoiceOptions.cashDiscountPercent) || 0))
  const cashDiscount = roundMoney((taxableValue * cashDiscountPercent) / 100)
  const creditAmount = Math.max(0, Number(invoiceOptions.creditAmount) || 0)

  const invoiceSubtotal = taxableValue + gstTotal
  const invoiceTotal = Math.max(0, invoiceSubtotal - extraDiscount - cashDiscount)
  const finalBeforeRound = Math.max(0, invoiceTotal - creditAmount)
  const finalAmount = Math.round(finalBeforeRound)
  const roundOff = roundMoney(finalAmount - finalBeforeRound)

  return {
    totalItems,
    totalBilledQuantity,
    totalFreeQuantity,
    totalQuantity,
    grossPurchase: roundMoney(grossPurchase),
    itemDiscounts: roundMoney(itemDiscounts),
    extraDiscount: roundMoney(extraDiscount),
    cashDiscount: roundMoney(cashDiscount),
    taxableValue: roundMoney(taxableValue),
    gstTotal: roundMoney(gstTotal),
    cgstTotal: roundMoney(cgstTotal),
    sgstTotal: roundMoney(sgstTotal),
    igstTotal: roundMoney(igstTotal),
    invoiceSubtotal: roundMoney(invoiceSubtotal),
    invoiceTotal: roundMoney(invoiceTotal),
    creditAmount: roundMoney(creditAmount),
    roundOff,
    finalAmount,
    lineResults,
  }
}