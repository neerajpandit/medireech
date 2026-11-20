import { z } from 'zod'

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

function refineBatchDates(values, context, { requireFutureExpiry = false, allowPastExpiry = false } = {}) {
  const expiry = parseDate(values.expiryDate)
  const manufacturing = values.manufacturingDate ? parseDate(values.manufacturingDate) : null
  const received = values.receivedDate ? parseDate(values.receivedDate) : null
  const today = startOfToday()

  if (!expiry) {
    context.addIssue({ code: 'custom', path: ['expiryDate'], message: 'Enter a valid expiry date' })
    return
  }

  if (!manufacturing) {
    context.addIssue({
      code: 'custom',
      path: ['manufacturingDate'],
      message: 'Manufacturing date is required',
    })
    return
  }

  if (manufacturing > today) {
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

  if (manufacturing > expiry) {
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

export const pharmacyInventorySettingsSchema = z.object({
  lowStockThreshold: nonNegativeInt,
  pharmacySku: z.string().trim().max(64, 'SKU is too long').optional().or(z.literal('')),
  notes: z.string().trim().max(500, 'Notes are too long').optional().or(z.literal('')),
  preferredSupplierId: z.string().trim().optional().or(z.literal('')),
})
