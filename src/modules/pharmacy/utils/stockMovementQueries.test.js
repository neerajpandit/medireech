import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildMovementKpis, filterMovements, sortMovements } from './stockMovementQueries.js'

describe('stockMovementQueries', () => {
  const rows = [
    {
      id: '1',
      movementType: 'STOCK_FOUND',
      direction: 'IN',
      quantity: 5,
      movementDate: '2026-05-01T10:00:00Z',
      medicineName: 'Paracetamol',
      batchNumber: 'A1',
      reason: 'Found pack',
      movementLabel: 'Stock found',
      performedBy: 'Owner',
    },
    {
      id: '2',
      movementType: 'DAMAGE',
      direction: 'OUT',
      quantity: 2,
      movementDate: '2026-06-01T10:00:00Z',
      medicineName: 'Amoxicillin',
      batchNumber: 'B2',
      reason: 'Broken',
      movementLabel: 'Damage',
      performedBy: 'Owner',
    },
  ]

  it('filters by type and direction together', () => {
    const filtered = filterMovements(rows, { movementType: 'DAMAGE', direction: 'OUT' })
    assert.equal(filtered.length, 1)
    assert.equal(filtered[0].id, '2')
  })

  it('sorts by movement date descending', () => {
    const sorted = sortMovements(rows, 'movementDate', 'desc')
    assert.equal(sorted[0].id, '2')
  })

  it('builds KPI totals', () => {
    const kpis = buildMovementKpis(rows)
    assert.equal(kpis.stockIn, 5)
    assert.equal(kpis.stockOut, 2)
    assert.equal(kpis.adjustmentCount, 2)
  })
})
