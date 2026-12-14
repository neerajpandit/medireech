import test from 'node:test'
import assert from 'node:assert/strict'
import { findInventoryByCodeLocal } from './inventoryBarcodeLookup.js'

test('findInventoryByCodeLocal matches pharmacy SKU', () => {
  const medicines = [{ id: 'inv1', name: 'Tab A', isActive: true, pharmacySku: '8901234' }]
  const batches = [
    {
      medicineId: 'inv1',
      status: 'ACTIVE',
      physicalQuantity: 10,
      reservedQuantity: 0,
      expiryDate: '2030-01-01',
    },
  ]

  const match = findInventoryByCodeLocal(medicines, batches, '8901234')
  assert.equal(match.inventoryId, 'inv1')
  assert.equal(match.matchedBy, 'sku')
})