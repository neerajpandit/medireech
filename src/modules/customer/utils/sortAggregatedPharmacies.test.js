import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sortAggregatedPharmacies } from './sortAggregatedPharmacies.js'

const sample = [
  { pharmacyId: 'a', matchedCount: 2, distanceKm: 3, bestDiscountPercentage: 5 },
  { pharmacyId: 'b', matchedCount: 1, distanceKm: 1, bestDiscountPercentage: 15 },
]

describe('sortAggregatedPharmacies', () => {
  it('sorts by distance', () => {
    const sorted = sortAggregatedPharmacies(sample, 'distance')
    assert.equal(sorted[0].pharmacyId, 'b')
  })

  it('sorts by discount', () => {
    const sorted = sortAggregatedPharmacies(sample, 'discount')
    assert.equal(sorted[0].pharmacyId, 'b')
  })
})