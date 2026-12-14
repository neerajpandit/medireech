import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { medicineToCartItem, parseStoredCart } from './customerCartStorage.js'

describe('customerCartStorage', () => {
  it('normalizes medicines into cart lines', () => {
    const line = medicineToCartItem({ id: 'abc', name: 'Dolo', prescriptionType: 'OTC' }, 2)
    assert.equal(line.medicineId, 'abc')
    assert.equal(line.quantity, 2)
  })

  it('drops invalid stored rows', () => {
    const items = parseStoredCart(JSON.stringify([{ medicineId: 'x', name: 'Ok' }, { name: 'No id' }]))
    assert.equal(items.length, 1)
  })
})