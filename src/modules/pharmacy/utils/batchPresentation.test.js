import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  getBatchAvailableQuantityLocal,
  getBatchExpiryStatus,
  getBatchPresentationStatus,
} from './batchPresentation.js'

describe('batchPresentation', () => {
  const now = new Date('2026-06-01T12:00:00Z').getTime()

  it('returns zero available for expired batches', () => {
    const batch = {
      expiryDate: '2020-01-01',
      physicalQuantity: 100,
      reservedQuantity: 0,
    }
    assert.equal(getBatchAvailableQuantityLocal(batch, now), 0)
    assert.equal(getBatchPresentationStatus(batch, now), 'EXPIRED')
  })

<<<<<<< HEAD
  it('uses 90 and 30 day expiry bands', () => {
    const near = { expiryDate: '2026-08-01', physicalQuantity: 10, reservedQuantity: 0 }
    const critical = { expiryDate: '2026-06-20', physicalQuantity: 10, reservedQuantity: 0 }
=======
  it('uses platform near-expiry and critical day bands', () => {
    const near = { expiryDate: '2026-06-25', physicalQuantity: 10, reservedQuantity: 0 }
    const critical = { expiryDate: '2026-06-10', physicalQuantity: 10, reservedQuantity: 0 }
>>>>>>> origin/feature/frontend-integration
    assert.equal(getBatchExpiryStatus(near, now), 'NEAR_EXPIRY')
    assert.equal(getBatchExpiryStatus(critical, now), 'CRITICAL_EXPIRY')
    assert.equal(getBatchPresentationStatus(critical, now), 'CRITICAL_EXPIRY')
  })

  it('subtracts reserved and quarantined from available', () => {
    const batch = {
      expiryDate: '2027-01-01',
      physicalQuantity: 50,
      reservedQuantity: 10,
      quarantinedQuantity: 5,
    }
    assert.equal(getBatchAvailableQuantityLocal(batch, now), 35)
  })
})
