import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findPharmacySkuDuplicate, getMedicineStockLevel } from './inventorySearchHelpers.js'

describe('inventorySearchHelpers', () => {
  it('maps stock level separately from expiry status', () => {
    assert.equal(getMedicineStockLevel('NEAR_EXPIRY'), 'IN_STOCK')
    assert.equal(getMedicineStockLevel('LOW_STOCK'), 'LOW_STOCK')
    assert.equal(getMedicineStockLevel('EXPIRED'), 'OUT_OF_STOCK')
  })

  it('detects duplicate pharmacy SKU case-insensitively', () => {
    const medicines = [
      { id: 'm1', pharmacySku: 'ABC' },
      { id: 'm2', pharmacySku: 'xyz' },
    ]
    assert.equal(findPharmacySkuDuplicate(medicines, 'xyz', 'm1')?.id, 'm2')
    assert.equal(findPharmacySkuDuplicate(medicines, 'abc', 'm1'), null)
  })
})
