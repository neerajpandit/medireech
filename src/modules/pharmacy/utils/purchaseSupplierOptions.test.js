import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterPurchaseSupplierOptions } from './purchaseSupplierOptions.js'

describe('filterPurchaseSupplierOptions', () => {
  const options = [
    { id: '1', name: 'Self', isSelf: true },
    { id: '2', name: 'ABC Pharma', contactPerson: 'Ravi', phone: '9876543210' },
    { id: '3', name: 'City Agency', phone: '9123456780' },
  ]

  it('returns all options when search is empty', () => {
    assert.equal(filterPurchaseSupplierOptions(options, '').length, 3)
  })

  it('filters by supplier name', () => {
    assert.equal(filterPurchaseSupplierOptions(options, 'abc').length, 1)
  })

  it('filters by contact and phone', () => {
    assert.equal(filterPurchaseSupplierOptions(options, 'ravi').length, 1)
    assert.equal(filterPurchaseSupplierOptions(options, '9123').length, 1)
  })

  it('finds Self by name', () => {
    assert.equal(filterPurchaseSupplierOptions(options, 'self')[0]?.name, 'Self')
  })
})