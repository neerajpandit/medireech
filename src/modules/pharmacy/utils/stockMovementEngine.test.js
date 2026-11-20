import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MOVEMENT_TYPES } from '../../../constants/stockMovements.js'
import {
  computeQuantityAfter,
  getAdjustablePhysical,
  validateStockMovement,
} from './stockMovementEngine.js'

const medicine = { id: 'm1', name: 'Test' }
const now = new Date('2026-06-01T12:00:00Z').getTime()

describe('stockMovementEngine', () => {
  it('records stock-in movement', () => {
    const batch = {
      id: 'b1',
      medicineId: 'm1',
      physicalQuantity: 10,
      reservedQuantity: 0,
      expiryDate: '2027-01-01',
    }
    const result = validateStockMovement({
      batch,
      medicine,
      payload: {
        movementType: MOVEMENT_TYPES.STOCK_FOUND,
        quantity: 5,
        reason: 'Found in back room',
      },
      now,
    })
    assert.equal(result.ok, true)
    assert.equal(result.quantityBefore, 10)
    assert.equal(result.quantityAfter, 15)
    assert.equal(result.direction, 'IN')
  })

  it('records stock-out damage movement', () => {
    const batch = {
      id: 'b1',
      medicineId: 'm1',
      physicalQuantity: 10,
      reservedQuantity: 2,
      expiryDate: '2027-01-01',
    }
    const result = validateStockMovement({
      batch,
      medicine,
      payload: {
        movementType: MOVEMENT_TYPES.DAMAGE,
        quantity: 3,
        reason: 'Broken blister pack',
      },
      now,
    })
    assert.equal(result.ok, true)
    assert.equal(result.quantityAfter, 7)
  })

  it('rejects decimal quantity', () => {
    const batch = { id: 'b1', medicineId: 'm1', physicalQuantity: 10, reservedQuantity: 0, expiryDate: '2027-01-01' }
    const result = validateStockMovement({
      batch,
      medicine,
      payload: { movementType: MOVEMENT_TYPES.STOCK_LOSS, quantity: 1.5, reason: 'Test loss' },
      now,
    })
    assert.equal(result.ok, false)
  })

  it('prevents removing reserved stock', () => {
    const batch = { id: 'b1', medicineId: 'm1', physicalQuantity: 10, reservedQuantity: 8, expiryDate: '2027-01-01' }
    const result = validateStockMovement({
      batch,
      medicine,
      payload: { movementType: MOVEMENT_TYPES.STOCK_LOSS, quantity: 5, reason: 'Test loss qty' },
      now,
    })
    assert.equal(result.ok, false)
  })

  it('prevents damage on quarantined batch', () => {
    const batch = {
      id: 'b1',
      medicineId: 'm1',
      physicalQuantity: 10,
      reservedQuantity: 0,
      quarantinedQuantity: 4,
      expiryDate: '2027-01-01',
    }
    const result = validateStockMovement({
      batch,
      medicine,
      payload: { movementType: MOVEMENT_TYPES.DAMAGE, quantity: 2, reason: 'Damaged unit' },
      now,
    })
    assert.equal(result.ok, false)
  })

  it('supports stock correction IN and OUT', () => {
    const batch = { id: 'b1', medicineId: 'm1', physicalQuantity: 10, reservedQuantity: 0, expiryDate: '2027-01-01' }
    const out = validateStockMovement({
      batch,
      medicine,
      payload: {
        movementType: MOVEMENT_TYPES.STOCK_CORRECTION,
        direction: 'OUT',
        quantity: 2,
        reason: 'Cycle count fix',
      },
      now,
    })
    assert.equal(out.quantityAfter, 8)
    const inn = validateStockMovement({
      batch: { ...batch, physicalQuantity: 8 },
      medicine,
      payload: {
        movementType: MOVEMENT_TYPES.STOCK_CORRECTION,
        direction: 'IN',
        quantity: 3,
        reason: 'Cycle count fix',
      },
      now,
    })
    assert.equal(inn.quantityAfter, 11)
  })

  it('computes adjustable physical excluding reserved and quarantine', () => {
    assert.equal(getAdjustablePhysical({ physicalQuantity: 20, reservedQuantity: 5, quarantinedQuantity: 3 }), 12)
  })

  it('computeQuantityAfter applies direction', () => {
    assert.equal(computeQuantityAfter(10, 'IN', 4), 14)
    assert.equal(computeQuantityAfter(10, 'OUT', 4), 6)
  })
})
