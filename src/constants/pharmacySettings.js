export const PHARMACY_ID_GREENLEAF = 'pharm_greenleaf'

export const PHARMACY_VERIFICATION_STATUS = {
  PENDING: { label: 'Pending review', tone: 'pending' },
  ACTIVE: { label: 'Active', tone: 'success' },
  ACTION_REQUIRED: { label: 'Action required', tone: 'pending' },
  REJECTED: { label: 'Rejected', tone: 'error' },
  SUSPENDED: { label: 'Suspended', tone: 'error' },
}

export const DOCUMENT_STATUS = {
  NOT_UPLOADED: { label: 'Not uploaded', tone: 'neutral' },
  PENDING_REVIEW: { label: 'Pending review', tone: 'pending' },
  VERIFIED: { label: 'Verified', tone: 'success' },
  ACTION_REQUIRED: { label: 'Action required', tone: 'pending' },
  REJECTED: { label: 'Rejected', tone: 'error' },
}

export const STAFF_MEMBER_ROLES = {
  PHARMACIST: { label: 'Pharmacist', description: 'Inventory, reservations, prescriptions, permitted reports.' },
  STAFF: { label: 'Staff', description: 'Limited reservation and inventory tasks. No staff or reports.' },
}

export const STAFF_MEMBER_STATUS = {
  INVITED: { label: 'Invited', tone: 'info' },
  ACTIVE: { label: 'Active', tone: 'success' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
}

export const SETTINGS_SECTIONS = [
  { id: 'profile', label: 'Pharmacy profile' },
  { id: 'address', label: 'Address & location' },
  { id: 'hours', label: 'Operating hours' },
  { id: 'licence', label: 'Licence & documents' },
  { id: 'staff', label: 'Staff management' },
  { id: 'notifications', label: 'Notification preferences' },
  { id: 'security', label: 'Account & security' },
]

export const STAFF_ROLE_PERMISSIONS = {
  OWNER: [
    'Full pharmacy access',
    'Profile, settings, and staff management',
    'Inventory, reservations, and reports',
    'Own account security',
  ],
  PHARMACIST: [
    'View pharmacy information',
    'Inventory and reservation operations',
    'Prescription verification',
    'Permitted reports',
  ],
  STAFF: [
    'View pharmacy information',
    'Limited reservations and inventory',
    'No prescription verification',
    'No staff management or reports',
  ],
}
