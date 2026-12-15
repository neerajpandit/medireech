import { z } from 'zod'
<<<<<<< HEAD
=======
import { GST_SUPPLY_TYPES } from './purchaseCalculations.js'
>>>>>>> origin/feature/frontend-integration

function parseDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

const positiveInt = z.coerce.number().int('Enter a whole number').positive('Must be greater than zero')
const nonNegativeInt = z.coerce.number().int('Enter a whole number').min(0, 'Cannot be negative')

const price = z.coerce.number().min(0, 'Price cannot be negative')

<<<<<<< HEAD
function refineBatchDates(values, context, { requireFutureExpiry = false, allowPastExpiry = false } = {}) {
=======
function refineBatchDates(
  values,
  context,
  { requireFutureExpiry = false, allowPastExpiry = false, allowMissingManufacturing = false } = {},
) {
>>>>>>> origin/feature/frontend-integration
  const expiry = parseDate(values.expiryDate)
  const manufacturing = values.manufacturingDate ? parseDate(values.manufacturingDate) : null
  const received = values.receivedDate ? parseDate(values.receivedDate) : null
  const today = startOfToday()

  if (!expiry) {
    context.addIssue({ code: 'custom', path: ['expiryDate'], message: 'Enter a valid expiry date' })
    return
  }

<<<<<<< HEAD
  if (!manufacturing) {
=======
  if (!manufacturing && !allowMissingManufacturing) {
>>>>>>> origin/feature/frontend-integration
    context.addIssue({
      code: 'custom',
      path: ['manufacturingDate'],
      message: 'Manufacturing date is required',
    })
    return
  }

<<<<<<< HEAD
  if (manufacturing > today) {
=======
  if (manufacturing && manufacturing > today) {
>>>>>>> origin/feature/frontend-integration
    context.addIssue({
      code: 'custom',
      path: ['manufacturingDate'],
      message: 'Manufacturing date cannot be in the future',
    })
  }

  if (received) {
    if (received > today) {
      context.addIssue({
        code: 'custom',
        path: ['receivedDate'],
        message: 'Received date cannot be in the future',
      })
    }
  }

<<<<<<< HEAD
  if (manufacturing > expiry) {
=======
  if (manufacturing && manufacturing > expiry) {
>>>>>>> origin/feature/frontend-integration
    context.addIssue({
      code: 'custom',
      path: ['manufacturingDate'],
      message: 'Manufacturing date cannot be after expiry date',
    })
  }

  if (requireFutureExpiry && !allowPastExpiry && expiry <= today) {
    context.addIssue({
      code: 'custom',
      path: ['expiryDate'],
      message: 'Expiry date must be later than today for new batches',
    })
  }
}

function refinePrices(values, context) {
  const mrp = Number(values.mrp)
  const selling = Number(values.sellingPrice)
  if (!Number.isNaN(mrp) && !Number.isNaN(selling) && selling > mrp) {
    context.addIssue({
      code: 'custom',
      path: ['sellingPrice'],
      message: 'Selling price cannot exceed MRP',
    })
  }
}

const batchSharedFields = {
  batchNumber: z.string().trim().min(1, 'Batch number is required'),
  manufacturingDate: z.string().min(1, 'Manufacturing date is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  purchasePrice: price,
  mrp: price,
  sellingPrice: price,
  manufacturer: z.string().trim().max(120, 'Manufacturer name is too long').optional().or(z.literal('')),
  taxRate: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
}

<<<<<<< HEAD
=======
/** Manual add / purchase line entry (matches future invoice line review). */
export const manualPurchaseLineSchema = z
  .object({
    invoiceNumber: z.string().trim().max(64).optional().or(z.literal('')),
    invoiceDate: z.string().optional().or(z.literal('')),
    manufacturer: z.string().trim().max(120).optional().or(z.literal('')),
    hsn: z.string().trim().max(16).optional().or(z.literal('')),
    batchNumber: z.string().trim().min(1, 'Batch number is required'),
    manufacturingDate: z.string().optional().or(z.literal('')),
    expiryDate: z.string().min(1, 'Expiry date is required'),
    receivedDate: z.string().min(1, 'Received date is required'),
    billedQuantity: nonNegativeInt,
    freeQuantity: nonNegativeInt.default(0),
    purchaseRate: z.coerce.number().min(0, 'Purchase rate cannot be negative'),
    discountPercent: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
    mrp: price,
    sellingPrice: price,
    gstPercent: z.coerce.number().min(0).max(100).optional().or(z.literal('')),
    gstSupplyType: z.enum([GST_SUPPLY_TYPES.INTRA_STATE, GST_SUPPLY_TYPES.INTER_STATE]).default(
      GST_SUPPLY_TYPES.INTRA_STATE,
    ),
  })
  .superRefine((values, context) => {
    refineBatchDates(values, context, { requireFutureExpiry: true, allowMissingManufacturing: true })
    refinePrices(values, context)

    const billed = Number(values.billedQuantity) || 0
    const free = Number(values.freeQuantity) || 0
    if (billed + free < 1) {
      context.addIssue({
        code: 'custom',
        path: ['billedQuantity'],
        message: 'Enter billed or free quantity so total stock is at least 1',
      })
    }

    if (billed < 1 && free > 0) {
      context.addIssue({
        code: 'custom',
        path: ['billedQuantity'],
        message: 'Billed quantity is required when recording purchase tax',
      })
    }

    const rate = Number(values.purchaseRate)
    if (billed > 0 && rate <= 0) {
      context.addIssue({
        code: 'custom',
        path: ['purchaseRate'],
        message: 'Purchase rate is required when billed quantity is set',
      })
    }
  })

>>>>>>> origin/feature/frontend-integration
export const batchFieldsSchema = z
  .object({
    ...batchSharedFields,
    receivedDate: z.string().min(1, 'Received date is required'),
    receivedQuantity: positiveInt,
  })
  .superRefine((values, context) => {
    refineBatchDates(values, context, { requireFutureExpiry: true })
    refinePrices(values, context)
  })

/** Legacy alias: initial add-medicine flow uses same create schema. */
export const batchCreateSchema = batchFieldsSchema

export const batchEditSchema = z
  .object({
    ...batchSharedFields,
  })
  .superRefine((values, context) => {
    refineBatchDates(values, context, { allowPastExpiry: true })
    refinePrices(values, context)
  })

/** @deprecated Use stockMovementAdjustmentSchema */
export const stockAdjustmentSchema = z.object({
  type: z.enum(['add', 'remove']),
  quantity: positiveInt,
  reason: z.string().trim().min(3, 'Reason is required'),
  notes: z.string().optional(),
})

export const stockMovementAdjustmentSchema = z
  .object({
    movementType: z.enum(['DAMAGE', 'STOCK_LOSS', 'STOCK_FOUND', 'STOCK_CORRECTION']),
    direction: z.enum(['IN', 'OUT']).optional(),
    quantity: positiveInt,
    reason: z.string().trim().min(3, 'Reason is required'),
    notes: z.string().trim().max(500).optional().or(z.literal('')),
  })
  .superRefine((values, context) => {
    if (values.movementType === 'STOCK_CORRECTION' && !values.direction) {
      context.addIssue({
        code: 'custom',
        path: ['direction'],
        message: 'Select IN or OUT for stock correction',
      })
    }
    if (values.movementType === 'STOCK_CORRECTION' && values.reason.trim().length < 5) {
      context.addIssue({
        code: 'custom',
        path: ['reason'],
        message: 'Stock correction needs a detailed reason (at least 5 characters)',
      })
    }
  })

export const lowStockThresholdSchema = z.object({
  lowStockThreshold: positiveInt,
})

<<<<<<< HEAD
=======
export const pharmacyLocalMedicineSchema = z
  .object({
    medicineName: z.string().trim().min(2, 'Medicine name is required').max(200),
    brandName: z.string().trim().max(200).optional().or(z.literal('')),
    genericName: z.string().trim().max(200).optional().or(z.literal('')),
    composition: z.string().trim().max(500).optional().or(z.literal('')),
    strength: z.string().trim().max(80).optional().or(z.literal('')),
    manufacturer: z.string().trim().max(160).optional().or(z.literal('')),
    dosageForm: z.string().min(1, 'Dosage form is required'),
    packQuantity: z.coerce.number().positive('Pack quantity is required'),
    packUnit: z.string().trim().min(1, 'Pack unit is required'),
    prescriptionType: z.string().min(1, 'Prescription type is required'),
  })
  .superRefine((values, context) => {
    if (!values.genericName?.trim() && !values.composition?.trim()) {
      context.addIssue({
        code: 'custom',
        path: ['genericName'],
        message: 'Enter generic name or composition',
      })
    }
  })

>>>>>>> origin/feature/frontend-integration
export const pharmacyInventorySettingsSchema = z.object({
  lowStockThreshold: nonNegativeInt,
  pharmacySku: z.string().trim().max(64, 'SKU is too long').optional().or(z.literal('')),
  notes: z.string().trim().max(500, 'Notes are too long').optional().or(z.literal('')),
<<<<<<< HEAD
  preferredSupplierId: z.string().trim().optional().or(z.literal('')),
=======
  preferredSupplierId: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((value) => value === '' || /^[a-f0-9]{24}$/i.test(value), 'Select a valid supplier'),
>>>>>>> origin/feature/frontend-integration
})
