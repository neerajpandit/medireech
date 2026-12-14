/** Normalize batch records for mock provider (backward compatible with legacy fields). */
export function normalizeBatchRecord(batch, { isNew = false } = {}) {
  const timestamp = new Date().toISOString()
  const receivedQuantity = batch.receivedQuantity ?? batch.physicalQuantity ?? 0
  const physicalQuantity = batch.physicalQuantity ?? receivedQuantity
  const mrp = batch.mrp ?? batch.sellingPrice ?? 0

  return {
    ...batch,
    pharmacyId: batch.pharmacyId ?? null,
    branchId: batch.branchId ?? null,
    manufacturer: batch.manufacturer ?? null,
    manufacturingDate: batch.manufacturingDate ?? null,
    receivedDate: batch.receivedDate ?? batch.manufacturingDate ?? null,
    purchasePrice: batch.purchasePrice ?? 0,
    mrp,
    sellingPrice: batch.sellingPrice ?? 0,
    taxRate: batch.taxRate ?? null,
    supplierId: batch.supplierId ?? null,
    supplierName: batch.supplierName ?? null,
    purchaseInvoiceNumber: batch.purchaseInvoiceNumber ?? null,
    receivedQuantity,
    physicalQuantity,
    reservedQuantity: batch.reservedQuantity ?? 0,
    quarantinedQuantity: batch.quarantinedQuantity ?? null,
    status: batch.status ?? 'ACTIVE',
    createdAt: batch.createdAt ?? timestamp,
    updatedAt: isNew ? timestamp : batch.updatedAt ?? timestamp,
  }
}

export function prepareNewBatchPayload(batch, { manufacturerDefault = null } = {}) {
  if (batch.receivedQuantity != null || batch.receivedDate) {
    return buildBatchFromCreateInput(batch, { manufacturerDefault })
  }
  return normalizeBatchRecord(
    {
      ...batch,
      receivedQuantity: batch.physicalQuantity ?? 0,
      mrp: batch.mrp ?? batch.sellingPrice ?? 0,
    },
    { isNew: true },
  )
}

export function buildBatchFromCreateInput(values, { manufacturerDefault = null } = {}) {
  const receivedQuantity = Number(values.receivedQuantity)
  const now = new Date().toISOString()
  return normalizeBatchRecord(
    {
      batchNumber: values.batchNumber.trim(),
      manufacturer: values.manufacturer?.trim() || manufacturerDefault || null,
      manufacturingDate: values.manufacturingDate,
      expiryDate: values.expiryDate,
      receivedDate: values.receivedDate,
      purchasePrice: Number(values.purchasePrice),
      mrp: Number(values.mrp),
      sellingPrice: Number(values.sellingPrice),
      taxRate: values.taxRate !== '' && values.taxRate != null ? Number(values.taxRate) : null,
      receivedQuantity,
      physicalQuantity: receivedQuantity,
      reservedQuantity: 0,
      quarantinedQuantity: null,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    },
    { isNew: true },
  )
}
