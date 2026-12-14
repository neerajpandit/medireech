export const UNASSIGNED_SUPPLIER_LABEL = 'Walk-in / Unassigned Supplier'
export const UNASSIGNED_SUPPLIER_FILTER = 'unassigned'

export function mapSupplierPurchaseSummary(row) {
  if (!row) return null
  return {
    id: String(row.id),
    receiptNumber: row.receiptNumber,
    supplierId: row.supplierId ? String(row.supplierId) : null,
    supplierName: row.supplierName ?? (row.supplierId ? 'Unknown supplier' : UNASSIGNED_SUPPLIER_LABEL),
    supplierGstin: row.supplierGstin ?? '',
    invoiceNumber: row.invoiceNumber,
    invoiceDate: row.invoiceDate,
    lineCount: row.lineCount ?? row.lines?.length ?? 0,
    totalQuantity: row.totalQuantity ?? 0,
    netPayable: row.netPayable ?? 0,
    createdAt: row.createdAt,
    lines: row.lines ?? [],
  }
}

export function buildSupplierPurchaseLinePayload(line, amounts, saveResult, medicineId = null) {
  return {
    inventoryId: saveResult.inventoryId,
    batchId: saveResult.batchId,
    medicineId: medicineId || undefined,
    medicineName: line.medicineName,
    batchNumber: line.batchNumber,
    expiryDate: line.expiryDate,
    billedQuantity: amounts.billedQuantity,
    freeQuantity: amounts.freeQuantity,
    physicalQuantity: amounts.physicalQuantity,
    purchaseRate: Number(line.purchaseRate) || 0,
    discountPercent: Number(line.discountPercent) || 0,
    mrp: Number(line.mrp) || 0,
    sellingPrice: Number(line.sellingPrice) || 0,
    hsn: line.hsn?.trim() || undefined,
    gstRate: Number(line.gstPercent) || 0,
    lineTotal: amounts.lineTotal,
  }
}