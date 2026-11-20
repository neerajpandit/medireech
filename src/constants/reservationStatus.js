export const RESERVATION_STATUS = {
  PENDING: { label: 'Pending', tone: 'pending' },
  CONFIRMED: { label: 'Confirmed', tone: 'info' },
  READY_FOR_PICKUP: { label: 'Ready for pickup', tone: 'success' },
  COLLECTED: { label: 'Collected', tone: 'neutral' },
  REJECTED: { label: 'Rejected', tone: 'error' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
}

// CANCELLED is terminal; not shown in reservation management tabs.

export const RESERVATION_TAB_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'READY_FOR_PICKUP',
  'COLLECTED',
  'REJECTED',
  'EXPIRED',
]

export const TERMINAL_RESERVATION_STATUSES = ['COLLECTED', 'REJECTED', 'EXPIRED', 'CANCELLED']
