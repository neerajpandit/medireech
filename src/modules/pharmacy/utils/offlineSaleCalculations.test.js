import test from 'node:test'
import assert from 'node:assert/strict'
import { computeSaleBillTotals, getInventorySellableQuantity } from './offlineSaleCalculations.js'

test('computeSaleBillTotals applies percentage discount', () => {
  const totals = computeSaleBillTotals(
    [
      { inventoryId: 'a', quantity: 2, unitPrice: 50 },
      { inventoryId: 'b', quantity: 1, unitPrice: 100 },
    ],
    10,
  )

  assert.equal(totals.subtotal, 200)
  assert.equal(totals.discountPercent, 10)
  assert.equal(totals.discount, 20)
  assert.equal(totals.grandTotal, 180)
})

test('getInventorySellableQuantity ignores reserved and expired stock', () => {
  const batches = [
    {
      medicineId: 'inv1',
      status: 'ACTIVE',
      physicalQuantity: 20,
      reservedQuantity: 5,
      expiryDate: '2030-01-01',
    },
    {
      medicineId: 'inv1',
      status: 'ACTIVE',
      physicalQuantity: 10,
      reservedQuantity: 0,
      expiryDate: '2020-01-01',
    },
  ]

  assert.equal(getInventorySellableQuantity(batches, 'inv1'), 15)
})