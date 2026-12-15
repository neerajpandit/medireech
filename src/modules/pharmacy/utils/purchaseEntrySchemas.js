import { z } from 'zod'
import { DOSAGE_FORM } from '../../../constants/medicines'
import { GST_SUPPLY_TYPES } from './purchaseCalculations'

const money = z.coerce.number().min(0)
const qty = z.coerce.number().int().min(0)

export function emptyPurchaseFormValues() {
  return {
    header: {
      supplierId: '',
      invoiceNumber: '',
      invoiceDate: '',
      extraDiscount: '',
      creditAmount: '',
      cashDiscountPercent: '',
      placedOrderId: '',
      remarks: '',
      gstSupplyType: GST_SUPPLY_TYPES.INTRA_STATE,
    },
    lines: [defaultPurchaseLine()],
  }
}

export const defaultPurchaseLine = () => ({
  medicineMode: 'custom',
  catalogueId: '',
  medicineName: '',
  brandName: '',
  genericName: '',
  composition: '',
  strength: '',
  manufacturer: '',
  dosageForm: DOSAGE_FORM.TABLET,
  packQuantity: 10,
  packUnit: 'TABLETS',
  prescriptionType: 'OTC',
  batchNumber: '',
  expiryDate: '',
  receivedDate: new Date().toISOString().slice(0, 10),
  billedQuantity: '',
  freeQuantity: 0,
  purchaseRate: '',
  discountPercent: '',
  mrp: '',
  sellingPrice: '',
  gstPercent: '',
  hsn: '',
})

export const purchaseInvoiceHeaderSchema = z.object({
  supplierId: z.string().trim().min(1, 'Select a supplier'),
  invoiceNumber: z.string().trim().max(64).optional().or(z.literal('')),
  invoiceDate: z.string().optional().or(z.literal('')),
  extraDiscount: money.optional().or(z.literal('')),
  creditAmount: money.optional().or(z.literal('')),
  cashDiscountPercent: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
  placedOrderId: z.string().trim().max(64).optional().or(z.literal('')),
  remarks: z.string().trim().max(500).optional().or(z.literal('')),
  gstSupplyType: z
    .enum([GST_SUPPLY_TYPES.INTRA_STATE, GST_SUPPLY_TYPES.INTER_STATE])
    .default(GST_SUPPLY_TYPES.INTRA_STATE),
})

export const purchaseTableLineSchema = z
  .object({
    medicineMode: z.enum(['catalogue', 'custom']),
    catalogueId: z.string().optional().or(z.literal('')),
    medicineName: z.string().trim().min(1, 'Medicine name is required'),
    brandName: z.string().optional().or(z.literal('')),
    genericName: z.string().optional().or(z.literal('')),
    composition: z.string().optional().or(z.literal('')),
    strength: z.string().optional().or(z.literal('')),
    manufacturer: z.string().optional().or(z.literal('')),
    dosageForm: z.string().min(1),
    packQuantity: z.coerce.number().positive(),
    packUnit: z.string().min(1),
    prescriptionType: z.string().min(1),
    batchNumber: z.string().trim().min(1, 'Batch is required'),
    expiryDate: z.string().min(1, 'Expiry is required'),
    receivedDate: z.string().min(1, 'Received date is required'),
    billedQuantity: qty,
    freeQuantity: qty.default(0),
    purchaseRate: z.coerce.number().min(0, 'Rate cannot be negative'),
    discountPercent: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
    mrp: z.coerce.number().positive('MRP is required'),
    sellingPrice: z.coerce.number().positive('Selling price is required'),
    gstPercent: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
    hsn: z.string().optional().or(z.literal('')),
  })
  .superRefine((values, ctx) => {
    if (values.medicineMode === 'catalogue' && !values.catalogueId) {
      ctx.addIssue({ code: 'custom', path: ['catalogueId'], message: 'Select a catalogue medicine' })
    }
    if (values.medicineMode === 'custom' && !values.genericName?.trim() && !values.composition?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['genericName'],
        message: 'Generic or composition required for custom medicine',
      })
    }
    if (values.billedQuantity + values.freeQuantity < 1) {
      ctx.addIssue({ code: 'custom', path: ['billedQuantity'], message: 'Enter billed or free quantity' })
    }
    if (values.billedQuantity > 0 && values.purchaseRate <= 0) {
      ctx.addIssue({ code: 'custom', path: ['purchaseRate'], message: 'Enter purchase rate when QTY is set' })
    }
    if (values.sellingPrice > values.mrp) {
      ctx.addIssue({ code: 'custom', path: ['sellingPrice'], message: 'Selling price cannot exceed MRP' })
    }
  })

export const purchaseEntrySchema = z.object({
  header: purchaseInvoiceHeaderSchema,
  lines: z.array(purchaseTableLineSchema).min(1, 'Add at least one medicine line'),
})