export const STOCK_STATUS = {
  IN_STOCK: { label: 'In stock', tone: 'success' },
  LOW_STOCK: { label: 'Low stock', tone: 'pending' },
  OUT_OF_STOCK: { label: 'Out of stock', tone: 'error' },
  NEAR_EXPIRY: { label: 'Near expiry', tone: 'pending' },
  CRITICAL_EXPIRY: { label: 'Critical expiry', tone: 'error' },
  /** @deprecated Use NEAR_EXPIRY — kept for legacy filter values */
  EXPIRING_SOON: { label: 'Near expiry', tone: 'pending' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
}

export const EXPIRY_STATUS = {
  NORMAL: { label: 'Normal', tone: 'success' },
  NEAR_EXPIRY: { label: 'Near expiry', tone: 'pending' },
  CRITICAL_EXPIRY: { label: 'Critical expiry', tone: 'error' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
}

export const BATCH_STATUS = {
  ACTIVE: { label: 'Active', tone: 'success' },
  NEAR_EXPIRY: { label: 'Near expiry', tone: 'pending' },
  CRITICAL_EXPIRY: { label: 'Critical expiry', tone: 'error' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
  OUT_OF_STOCK: { label: 'Out of stock', tone: 'error' },
  QUARANTINED: { label: 'Quarantined', tone: 'pending' },
  /** @deprecated Use OUT_OF_STOCK */
  DEPLETED: { label: 'Out of stock', tone: 'error' },
}

export const BATCH_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All batch statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'NEAR_EXPIRY', label: 'Near expiry' },
  { value: 'CRITICAL_EXPIRY', label: 'Critical expiry' },
  { value: 'OUT_OF_STOCK', label: 'Out of stock' },
  { value: 'QUARANTINED', label: 'Quarantined' },
  { value: 'EXPIRED', label: 'Expired' },
]

export const STOCK_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All stock levels' },
  { value: 'IN_STOCK', label: 'In stock' },
  { value: 'LOW_STOCK', label: 'Low stock' },
  { value: 'OUT_OF_STOCK', label: 'Out of stock' },
]

export const EXPIRY_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All expiry statuses' },
  { value: 'NORMAL', label: 'Normal' },
  { value: 'NEAR_EXPIRY', label: 'Near expiry (≤60 days)' },
  { value: 'CRITICAL_EXPIRY', label: 'Critical expiry (≤30 days)' },
  { value: 'EXPIRED', label: 'Expired' },
]

/** @deprecated Use EXPIRY_STATUS_FILTER_OPTIONS */
export const EXPIRY_RANGE_FILTER_OPTIONS = [
  { value: '', label: 'Any expiry' },
  { value: 'expiring_soon', label: 'Expiring within 60 days' },
  { value: 'expired', label: 'Already expired' },
  { value: 'valid', label: 'Valid (not expired)' },
]
