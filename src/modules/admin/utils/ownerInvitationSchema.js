import { z } from 'zod'
import { OWNER_SETUP_METHOD } from '../../../constants/pharmacyOwners'

const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/

export const ownerInvitationSchema = z.object({
  pharmacyId: z.string().min(1, 'Select a pharmacy'),
  fullName: z.string().trim().min(2, 'Owner name is required'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-z0-9._-]+$/, 'Use lowercase letters, numbers, dots, underscores, or hyphens'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  mobile: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
  setupMethod: z.enum([OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION, OWNER_SETUP_METHOD.TEMPORARY_PASSWORD]),
})
