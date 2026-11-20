import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sortBatchesFefo } from './batchFefo.js'

describe('sortBatchesFefo', () => {
  const now = new Date('2026-06-01T12:00:00Z').getTime()

  it('orders allocatable batches before expired', () => {
    const batches = [
      {
        id: 'exp',
        batchNumber: 'EXP',
        expiryDate: '2020-01-01',
        physicalQuantity: 10,
        reservedQuantity: 0,
      },
      {
        id: 'good',
        batchNumber: 'GOOD',
        expiryDate: '2026-12-01',
        physicalQuantity: 5,
        reservedQuantity: 0,
        receivedDate: '2026-01-01',
      },
    ]
    const sorted = sortBatchesFefo(batches, now)
    assert.equal(sorted[0].id, 'good')
    assert.equal(sorted[1].id, 'exp')
  })

  it('sorts allocatable batches by earliest expiry first', () => {
    const batches = [
      {
        id: 'later',
        batchNumber: 'L',
        expiryDate: '2027-01-01',
        physicalQuantity: 5,
        reservedQuantity: 0,
      },
      {
        id: 'sooner',
        batchNumber: 'S',
        expiryDate: '2026-08-01',
        physicalQuantity: 5,
        reservedQuantity: 0,
      },
    ]
    const sorted = sortBatchesFefo(batches, now)
    assert.equal(sorted[0].id, 'sooner')
  })

  it('treats zero available batches after allocatable but before expired', () => {
    const batches = [
      {
        id: 'exp',
        batchNumber: 'E',
        expiryDate: '2020-01-01',
        physicalQuantity: 1,
        reservedQuantity: 0,
      },
      {
        id: 'depleted',
        batchNumber: 'D',
        expiryDate: '2027-01-01',
        physicalQuantity: 0,
        reservedQuantity: 0,
      },
      {
        id: 'active',
        batchNumber: 'A',
        expiryDate: '2026-09-01',
        physicalQuantity: 3,
        reservedQuantity: 0,
      },
    ]
    const sorted = sortBatchesFefo(batches, now)
    assert.equal(sorted[0].id, 'active')
    assert.equal(sorted[1].id, 'depleted')
    assert.equal(sorted[2].id, 'exp')
  })
})
