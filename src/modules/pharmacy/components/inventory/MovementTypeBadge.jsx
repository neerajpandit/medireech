import { StatusBadgeFromMap } from '../../../../components/ui/StatusBadgeFromMap'
import { MOVEMENT_DIRECTION, MOVEMENT_TYPE_LABELS } from '../../../../constants/stockMovements'

const directionMap = {
  IN: { label: 'In', tone: 'success' },
  OUT: { label: 'Out', tone: 'error' },
}

const typeToneMap = Object.fromEntries(
  Object.keys(MOVEMENT_TYPE_LABELS).map((key) => [key, { label: MOVEMENT_TYPE_LABELS[key], tone: 'neutral' }]),
)

export function MovementDirectionBadge({ direction }) {
  return <StatusBadgeFromMap statusMap={directionMap} status={direction} />
}

export function MovementTypeBadge({ movementType }) {
  return <StatusBadgeFromMap statusMap={typeToneMap} status={movementType} />
}

export function formatDirectionLabel(direction) {
  return direction === MOVEMENT_DIRECTION.IN ? 'Stock in' : 'Stock out'
}
