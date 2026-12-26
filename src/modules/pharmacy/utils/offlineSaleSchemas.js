import { z } from 'zod'

export const PAYMENT_MODES = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
  { value: 'OTHER', label: 'Other' },
]

export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
]

export function defaultSaleLine() {
  return {
    inventoryId: '',
    catalogueId: '',
    medicineName: '',
    quantity: '',
    unitPrice: '',
    maxMrp: '',
    sellableQuantity: '',
  }
}

export function emptyOfflineSaleFormValues() {
  return {
    patient: {
      name: '',
      mobile: '',
      age: '',
      gender: '',
      doctorName: '',
      addressLine: '',
    },
    paymentMode: 'CASH',
    billDiscountPercent: '',
    notes: '',
    lines: [defaultSaleLine()],
  }
}

const optionalNumber = z.union([z.literal(''), z.coerce.number()])

const saleLineSchema = z
  .object({
    inventoryId: z.string().min(1, 'Select a medicine from stock'),
    medicineName: z.string(),
    quantity: z.coerce.number().int().positive('Quantity is required'),
    unitPrice: z.coerce.number().positive('Selling price is required'),
    maxMrp: optionalNumber,
    sellableQuantity: optionalNumber,
  })
  .superRefine((line, ctx) => {
    if (line.maxMrp && line.unitPrice > Number(line.maxMrp)) {
      ctx.addIssue({ code: 'custom', path: ['unitPrice'], message: 'Price cannot exceed MRP' })
    }
    if (line.sellableQuantity && line.quantity > Number(line.sellableQuantity)) {
      ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Not enough stock available' })
    }
  })

const patientSchema = z.object({
  name: z.string().trim().min(2, 'Patient name is required'),
  mobile: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^[6-9]\d{9}$/.test(value), 'Enter a valid 10-digit mobile'),
  age: optionalNumber,
  gender: z.enum(['', 'MALE', 'FEMALE', 'OTHER']).optional(),
  doctorName: z.string().trim().optional(),
  addressLine: z.string().trim().optional(),
})

export const offlineSaleFormSchema = z.object({
  patient: patientSchema,
  paymentMode: z.enum(['CASH', 'UPI', 'CARD', 'OTHER']),
  billDiscountPercent: optionalNumber.refine(
    (value) => value === '' || (Number(value) >= 0 && Number(value) <= 100),
    'Discount must be between 0 and 100%',
  ),
  notes: z.string().trim().max(500).optional(),
  lines: z.array(saleLineSchema).min(1, 'Add at least one medicine'),
})