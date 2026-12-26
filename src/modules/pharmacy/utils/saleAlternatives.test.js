import { describe, expect, it } from 'vitest'
import { findSaleAlternatives } from './saleAlternatives'

const med = (id, extra = {}) => ({ id, name: id, compositions: [{ ingredientName: 'Ingredient', strength: '500', unit: 'mg' }], dosageForm: 'TABLET', routeOfAdministration: 'ORAL', ...extra })
const batch = (medicineId, purchasePrice, sellingPrice, extra = {}) => ({ medicineId, purchasePrice, sellingPrice, physicalQuantity: 10, reservedQuantity: 0, status: 'ACTIVE', ...extra })

describe('sale alternatives', () => {
  it('ranks matching in-stock alternatives by next batch margin', () => {
    const result = findSaleAlternatives(med('a'), [med('a'), med('b'), med('c')], [batch('b', 8, 10), batch('c', 5, 10)])
    expect(result.map((r) => r.id)).toEqual(['c', 'b'])
    expect(result[0].margin.percent).toBe(50)
  })
  it('excludes mismatches, unavailable stock and missing route', () => {
    const rows = [med('b', { dosageForm: 'CAPSULE' }), med('c', { routeOfAdministration: 'TOPICAL' }), med('d', { compositions: [{ ingredientName: 'Other', strength: '500', unit: 'mg' }] }), med('e')]
    expect(findSaleAlternatives(med('a'), rows, rows.map((r) => batch(r.id, 5, 10, { reservedQuantity: 10 })))).toEqual([])
    expect(findSaleAlternatives(med('a', { routeOfAdministration: null }), [med('b')], [batch('b', 5, 10)])).toEqual([])
  })
})
