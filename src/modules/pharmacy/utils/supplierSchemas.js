import { z } from 'zod'

const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

export const supplierFormSchema = z.object({
  name: z.string().trim().min(1, 'Supplier name is required').max(160),
  contactPerson: z.string().trim().max(120).optional().or(z.literal('')),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  email: z.string().trim().email('Enter a valid email').optional().or(z.literal('')),
  gstin: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((value) => value === '' || gstRegex.test(value), 'Enter a valid GSTIN'),
  drugLicenseNumber: z.string().trim().max(64).optional().or(z.literal('')),
  drugLicenseExpiry: z.string().optional().or(z.literal('')),
  addressLine: z.string().trim().max(300).optional().or(z.literal('')),
  city: z.string().trim().max(80).optional().or(z.literal('')),
  state: z.string().trim().max(80).optional().or(z.literal('')),
  pincode: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((value) => value === '' || /^[1-9][0-9]{5}$/.test(value), 'Enter a valid pincode'),
  alternatePhone: z.string().trim().max(20).optional().or(z.literal('')),
  category: z.string().trim().max(64).optional().or(z.literal('')),
  paymentTerms: z.string().trim().max(120).optional().or(z.literal('')),
  creditDays: z.coerce.number().int().min(0).max(365).optional().or(z.literal('')),
  openingBalance: z.coerce.number().optional().or(z.literal('')),
  creditLimit: z.coerce.number().min(0).optional().or(z.literal('')),
  preferredPaymentMethods: z.array(z.string()).optional().default([]),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
})