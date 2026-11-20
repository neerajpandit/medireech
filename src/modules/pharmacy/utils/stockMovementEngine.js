import {
  ADJUSTMENT_MOVEMENT_TYPES,
  MOVEMENT_DIRECTION,
  MOVEMENT_TYPES,
  resolveMovementDirection,
} from '../../../constants/stockMovements.js'
import { isBatchExpiredByDate } from './batchPresentation.js'

export function getAdjustablePhysical(batch) {
  const physical = batch.physicalQuantity ?? 0
  const reserved = batch.reservedQuantity ?? 0
  const quarantined = batch.quarantinedQuantity ?? 0
  return Math.max(0, physical - reserved - quarantined)
}

export function computeQuantityAfter(quantityBefore, direction, quantity) {
  if (direction === MOVEMENT_DIRECTION.IN) return quantityBefore + quantity
  return quantityBefore - quantity
}

export function validateStockMovement({ batch, medicine, payload, now = Date.now() }) {
  if (!medicine) return { ok: false, error: 'Medicine not found.' }
  if (!batch) return { ok: false, error: 'Batch not found.' }
  if (batch.medicineId !== medicine.id) return { ok: false, error: 'Batch does not belong to this medicine.' }

  const movementType = payload.movementType
  if (!movementType) return { ok: false, error: 'Movement type is required.' }

  const direction = resolveMovementDirection(movementType, payload.direction)
  if (!direction) {
    return { ok: false, error: 'Direction is required for stock correction movements.' }
  }

  const quantity = Number(payload.quantity)
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return { ok: false, error: 'Quantity must be a positive whole number.' }
  }

  const reason = payload.reason?.trim()
  if (!reason || reason.length < 3) {
    return { ok: false, error: 'A meaningful reason is required (at least 3 characters).' }
  }

  if (movementType === MOVEMENT_TYPES.STOCK_CORRECTION && reason.length < 5) {
    return { ok: false, error: 'Stock correction requires a detailed reason (at least 5 characters).' }
  }

  const adjustableTypes = new Set(ADJUSTMENT_MOVEMENT_TYPES)
  if (adjustableTypes.has(movementType) && isBatchExpiredByDate(batch, now)) {
    return { ok: false, error: 'Expired batches cannot be adjusted through this workflow.' }
  }

  if (
    [MOVEMENT_TYPES.DAMAGE, MOVEMENT_TYPES.STOCK_LOSS].includes(movementType) &&
    (batch.quarantinedQuantity ?? 0) > 0
  ) {
    return {
      ok: false,
      error: 'Quarantined stock cannot be removed via damage or loss. Use quarantine release when implemented.',
    }
  }

  const quantityBefore = batch.physicalQuantity ?? 0
  const quantityAfter = computeQuantityAfter(quantityBefore, direction, quantity)

  if (quantityAfter < 0) {
    return { ok: false, error: 'Physical quantity cannot be negative.' }
  }

  if (direction === MOVEMENT_DIRECTION.OUT) {
    const maxOut = getAdjustablePhysical(batch)
    if (quantity > maxOut) {
      return {
        ok: false,
        error: 'Cannot remove more than unreserved, non-quarantined physical stock.',
      }
    }
    if (quantity > quantityBefore - (batch.reservedQuantity ?? 0)) {
      return { ok: false, error: 'Reserved stock cannot be removed.' }
    }
  }

  return {
    ok: true,
    direction,
    quantity,
    quantityBefore,
    quantityAfter,
    reason,
    notes: payload.notes?.trim() || null,
  }
}

export function buildMovementRecord({
  batch,
  medicine,
  payload,
  validation,
  actor,
  movementId,
  movementDate,
}) {
  const timestamp = movementDate ?? new Date().toISOString()
  return {
    id: movementId,
    pharmacyId: payload.pharmacyId ?? null,
    branchId: payload.branchId ?? null,
    medicineId: medicine.id,
    batchId: batch.id,
    movementType: payload.movementType,
    direction: validation.direction,
    quantity: validation.quantity,
    quantityBefore: validation.quantityBefore,
    quantityAfter: validation.quantityAfter,
    movementDate: timestamp,
    referenceType: payload.referenceType ?? null,
    referenceId: payload.referenceId ?? null,
    reason: validation.reason,
    notes: validation.notes,
    performedBy: actor?.fullName ?? actor?.name ?? actor?.email ?? actor?.id ?? 'Pharmacy user',
    performedByRole: actor?.role ?? 'UNKNOWN',
    createdAt: timestamp,
    idempotencyKey: payload.idempotencyKey ?? null,
  }
}
