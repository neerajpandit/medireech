import { PHARMACY_ID_GREENLEAF } from '../../../constants/pharmacySettings'

export const initialStaffMembers = [
  {
    id: 'staff_001',
    pharmacyId: PHARMACY_ID_GREENLEAF,
    name: 'Rahul Mehta',
    email: 'staff@greenleaf.example',
    mobile: '+91 98760 12345',
    role: 'STAFF',
    status: 'ACTIVE',
    joinedAt: '2025-08-12T09:00:00.000Z',
    isOwner: false,
  },
  {
    id: 'staff_002',
    pharmacyId: PHARMACY_ID_GREENLEAF,
    name: 'Priya Joshi',
    email: 'priya.joshi@greenleaf.example',
    mobile: '+91 91234 98765',
    role: 'PHARMACIST',
    status: 'ACTIVE',
    joinedAt: '2025-06-01T10:30:00.000Z',
    isOwner: false,
  },
  {
    id: 'staff_003',
    pharmacyId: PHARMACY_ID_GREENLEAF,
    name: 'Karan Deshpande',
    email: 'karan.d@greenleaf.example',
    mobile: '+91 99887 11223',
    role: 'PHARMACIST',
    status: 'INVITED',
    joinedAt: '2026-03-20T08:00:00.000Z',
    isOwner: false,
  },
]

export function createStaffId() {
  return `staff_${Date.now().toString(36)}`
}
