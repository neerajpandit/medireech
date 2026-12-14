export const PHARMACY_ACCOUNT_STATUS = {
  ACTIVE: { label: 'Active', tone: 'success' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
}

export const PHARMACY_OPERATING_DISPLAY = {
  OPEN: { label: 'Open now', tone: 'success' },
  CLOSED: { label: 'Closed now', tone: 'neutral' },
  SCHEDULE_ONLY: { label: 'See schedule', tone: 'neutral' },
}

export const OWNER_SETUP_STATUS = {
  PENDING: { label: 'Pending setup', tone: 'pending' },
  COMPLETED: { label: 'Completed', tone: 'success' },
}

export const PHARMACY_SUSPENSION_STATUS = {
  NOT_SUSPENDED: { label: 'Not suspended', tone: 'success' },
  SUSPENDED: { label: 'Suspended', tone: 'error' },
}

export const APPROVED_PHARMACY_SORT_KEYS = ['approvedAt', 'name']
