import { z } from 'zod'

const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/
const pinRegex = /^\d{6}$/

export const approvedPharmacyEditSchema = z.object({
  pharmacyName: z.string().trim().min(2, 'Pharmacy name is required'),
  registrationNumber: z.string().trim().min(3, 'Registration number is required'),
  licenceNumber: z.string().trim().min(3, 'Licence number is required'),
  contactNumber: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  ownerName: z.string().trim().min(2, 'Owner name is required'),
  ownerEmail: z.string().trim().email('Enter a valid owner email'),
  ownerMobile: z.string().trim().regex(mobileRegex, 'Enter a valid owner mobile number'),
  shopNumber: z.string().trim().min(1, 'Shop or building is required'),
  street: z.string().trim().min(1, 'Street or locality is required'),
  area: z.string().trim().min(1, 'Area is required'),
  city: z.string().trim().min(1, 'City is required'),
  state: z.string().trim().min(1, 'State is required'),
  pinCode: z.string().trim().regex(pinRegex, 'Enter a valid 6-digit PIN code'),
})
