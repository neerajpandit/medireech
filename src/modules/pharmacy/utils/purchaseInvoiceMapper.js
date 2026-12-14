import { defaultPurchaseLine } from './purchaseEntrySchemas'
import { GST_SUPPLY_TYPES } from './purchaseCalculations'

export function mapExtractionToPurchaseForm(extraction) {
  if (!extraction) return null

  const header = {
    supplierId: '',
    invoiceNumber: extraction.header?.invoiceNumber ?? '',
    invoiceDate: extraction.header?.invoiceDate ?? '',
    placedOrderId: extraction.header?.placedOrderId ?? '',
    extraDiscount: extraction.header?.extraDiscount ?? '',
    creditAmount: '',
    cashDiscountPercent: '',
    remarks: [extraction.header?.remarks, extraction.header?.supplierName ? `Supplier: ${extraction.header.supplierName}` : '']
      .filter(Boolean)
      .join('\n'),
    gstSupplyType: extraction.header?.gstSupplyType ?? GST_SUPPLY_TYPES.INTRA_STATE,
  }

  const lines = (extraction.lines || []).map((row) => ({
    ...defaultPurchaseLine(),
    medicineMode: 'custom',
    medicineName: row.medicineName ?? '',
    brandName: '',
    genericName: row.medicineName ?? '',
    composition: '',
    strength: '',
    manufacturer: row.manufacturer ?? '',
    hsn: row.hsn ?? '',
    batchNumber: row.batchNumber ?? '',
    expiryDate: row.expiryDate ?? '',
    receivedDate: row.receivedDate ?? defaultPurchaseLine().receivedDate,
    billedQuantity: row.billedQuantity ?? '',
    freeQuantity: row.freeQuantity ?? 0,
    purchaseRate: row.purchaseRate ?? '',
    discountPercent: row.discountPercent ?? '',
    mrp: row.mrp ?? '',
    sellingPrice: row.sellingPrice ?? row.mrp ?? '',
    gstPercent: row.gstPercent ?? '',
    dosageForm: row.dosageForm ?? 'TABLET',
    packQuantity: row.packQuantity ?? 10,
    packUnit: row.packUnit ?? 'TABLETS',
    prescriptionType: row.prescriptionType ?? 'OTC',
  }))

  return {
    header,
    lines: lines.length ? lines : [defaultPurchaseLine()],
  }
}