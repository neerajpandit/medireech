import { z } from 'zod'

const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/
const pinRegex = /^[1-9][0-9]{5}$/

export const profileSchema = z.object({
  pharmacyName: z.string().trim().min(2, 'Pharmacy name is required'),
  ownerName: z.string().trim().min(2, 'Owner name is required'),
  mobile: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  registrationNumber: z.string().trim().min(3, 'Registration number is required'),
  contactPerson: z.string().trim().min(2, 'Contact person is required'),
})

export const addressSchema = z.object({
  shopNumber: z.string().trim().min(1, 'Shop or building is required'),
  street: z.string().trim().min(1, 'Street or locality is required'),
  area: z.string().trim().min(1, 'Area is required'),
  city: z.string().trim().min(1, 'City is required'),
  state: z.string().trim().min(1, 'State is required'),
  pinCode: z.string().trim().regex(pinRegex, 'Enter a valid 6-digit PIN code'),
  latitude: z.string().trim().optional(),
  longitude: z.string().trim().optional(),
})

const daySchema = z.object({
  open: z.coerce.boolean(),
  opensAt: z.string(),
  closesAt: z.string(),
})

const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

function refineOperatingHours(days, context) {
  weekDays.forEach((day) => {
    const value = days[day]
    if (!value?.open) return
    if (!value.opensAt || !value.closesAt) {
      context.addIssue({
        code: 'custom',
        message: `${day}: opening and closing times are required`,
        path: [day],
      })
      return
    }
    if (value.closesAt <= value.opensAt) {
      context.addIssue({
        code: 'custom',
        message: `${day}: closing time must be later than opening time`,
        path: [day],
      })
    }
  })
}

export const operatingHoursSchema = z
  .object({
    monday: daySchema,
    tuesday: daySchema,
    wednesday: daySchema,
    thursday: daySchema,
    friday: daySchema,
    saturday: daySchema,
    sunday: daySchema,
  })
  .superRefine(refineOperatingHours)

export const licenceMetaSchema = z
  .object({
    licenceNumber: z.string().trim().min(1, 'Licence number is required'),
    licenceType: z.string().trim().min(1, 'Licence type is required'),
    issuingAuthority: z.string().trim().min(1, 'Issuing authority is required'),
    issueDate: z.string().min(1, 'Issue date is required'),
    expiryDate: z.string().min(1, 'Expiry date is required'),
  })
  .refine((values) => values.expiryDate >= values.issueDate, {
    message: 'Expiry date must be on or after issue date',
    path: ['expiryDate'],
  })

export const inviteStaffSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-z0-9._-]+$/, 'Use lowercase letters, numbers, dots, underscores, or hyphens'),
  password: z.string().min(8, 'Use at least 8 characters'),
  email: z.string().trim().email('Enter a valid email'),
  mobile: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
  role: z.enum(['PHARMACIST', 'STAFF']),
})

export const editStaffSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email'),
  mobile: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
  role: z.enum(['PHARMACIST', 'STAFF']),
})

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Z]/, 'Include an uppercase letter')
      .regex(/[0-9]/, 'Include a number'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const LOGO_MAX_BYTES = 2 * 1024 * 1024
export const LOGO_ACCEPT = ['image/jpeg', 'image/png', 'image/webp']
export const DOCUMENT_MAX_BYTES = 5 * 1024 * 1024
export const DOCUMENT_ACCEPT = ['application/pdf', 'image/jpeg', 'image/png']

export function validateLogoFile(file) {
  if (!file) return null
  if (!LOGO_ACCEPT.includes(file.type)) return 'Logo must be JPEG, PNG, or WebP'
  if (file.size > LOGO_MAX_BYTES) return 'Logo must be 2 MB or smaller'
  return null
}

export function validateDocumentFile(file) {
  if (!file) return null
  if (!DOCUMENT_ACCEPT.includes(file.type)) return 'Use PDF, JPEG, or PNG'
  if (file.size > DOCUMENT_MAX_BYTES) return 'Document must be 5 MB or smaller'
  return null
}
