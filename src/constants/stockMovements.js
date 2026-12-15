export const MOVEMENT_DIRECTION = {
  IN: 'IN',
  OUT: 'OUT',
}

export const MOVEMENT_TYPES = {
  OPENING_STOCK: 'OPENING_STOCK',
  PURCHASE_RECEIVED: 'PURCHASE_RECEIVED',
  RESERVATION_HOLD: 'RESERVATION_HOLD',
  RESERVATION_RELEASE: 'RESERVATION_RELEASE',
  SALE_COLLECTED: 'SALE_COLLECTED',
  CUSTOMER_RETURN: 'CUSTOMER_RETURN',
  SUPPLIER_RETURN: 'SUPPLIER_RETURN',
  DAMAGE: 'DAMAGE',
  EXPIRED: 'EXPIRED',
  STOCK_LOSS: 'STOCK_LOSS',
  STOCK_FOUND: 'STOCK_FOUND',
  STOCK_CORRECTION: 'STOCK_CORRECTION',
  QUARANTINE: 'QUARANTINE',
  RELEASE_QUARANTINE: 'RELEASE_QUARANTINE',
}

/** Operational adjustment types enabled in IM-5 mock UI. */
export const ADJUSTMENT_MOVEMENT_TYPES = [
  MOVEMENT_TYPES.DAMAGE,
  MOVEMENT_TYPES.STOCK_LOSS,
  MOVEMENT_TYPES.STOCK_FOUND,
  MOVEMENT_TYPES.STOCK_CORRECTION,
]

const IN_TYPES = new Set([
  MOVEMENT_TYPES.OPENING_STOCK,
  MOVEMENT_TYPES.PURCHASE_RECEIVED,
  MOVEMENT_TYPES.RESERVATION_RELEASE,
  MOVEMENT_TYPES.CUSTOMER_RETURN,
  MOVEMENT_TYPES.STOCK_FOUND,
  MOVEMENT_TYPES.RELEASE_QUARANTINE,
])

const OUT_TYPES = new Set([
  MOVEMENT_TYPES.RESERVATION_HOLD,
  MOVEMENT_TYPES.SALE_COLLECTED,
  MOVEMENT_TYPES.SUPPLIER_RETURN,
  MOVEMENT_TYPES.DAMAGE,
  MOVEMENT_TYPES.EXPIRED,
  MOVEMENT_TYPES.STOCK_LOSS,
  MOVEMENT_TYPES.QUARANTINE,
])

export const MOVEMENT_TYPE_LABELS = {
  [MOVEMENT_TYPES.OPENING_STOCK]: 'Opening stock',
  [MOVEMENT_TYPES.PURCHASE_RECEIVED]: 'Purchase received',
  [MOVEMENT_TYPES.RESERVATION_HOLD]: 'Reservation hold',
  [MOVEMENT_TYPES.RESERVATION_RELEASE]: 'Reservation release',
<<<<<<< HEAD
  [MOVEMENT_TYPES.SALE_COLLECTED]: 'Sale collected',
=======
  [MOVEMENT_TYPES.SALE_COLLECTED]: 'Sale / counter bill',
>>>>>>> origin/feature/frontend-integration
  [MOVEMENT_TYPES.CUSTOMER_RETURN]: 'Customer return',
  [MOVEMENT_TYPES.SUPPLIER_RETURN]: 'Supplier return',
  [MOVEMENT_TYPES.DAMAGE]: 'Damage',
  [MOVEMENT_TYPES.EXPIRED]: 'Expired write-off',
  [MOVEMENT_TYPES.STOCK_LOSS]: 'Stock loss',
  [MOVEMENT_TYPES.STOCK_FOUND]: 'Stock found',
  [MOVEMENT_TYPES.STOCK_CORRECTION]: 'Stock correction',
  [MOVEMENT_TYPES.QUARANTINE]: 'Quarantine',
  [MOVEMENT_TYPES.RELEASE_QUARANTINE]: 'Release quarantine',
}

export const MOVEMENT_TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All movement types' },
  ...Object.entries(MOVEMENT_TYPE_LABELS).map(([value, label]) => ({ value, label })),
]

export const MOVEMENT_DIRECTION_FILTER_OPTIONS = [
  { value: '', label: 'All directions' },
  { value: MOVEMENT_DIRECTION.IN, label: 'Stock in' },
  { value: MOVEMENT_DIRECTION.OUT, label: 'Stock out' },
]

export function resolveMovementDirection(movementType, explicitDirection) {
  if (movementType === MOVEMENT_TYPES.STOCK_CORRECTION) {
    if (explicitDirection !== MOVEMENT_DIRECTION.IN && explicitDirection !== MOVEMENT_DIRECTION.OUT) {
      return null
    }
    return explicitDirection
  }
  if (IN_TYPES.has(movementType)) return MOVEMENT_DIRECTION.IN
  if (OUT_TYPES.has(movementType)) return MOVEMENT_DIRECTION.OUT
  return null
}

export function isAdjustmentMovementType(movementType) {
  return ADJUSTMENT_MOVEMENT_TYPES.includes(movementType)
}
