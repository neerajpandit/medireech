import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { aggregatePharmacyAvailability } from './aggregatePharmacyAvailability.js'

describe('aggregatePharmacyAvailability', () => {
  it('prefers pharmacies that stock every medicine in the cart', () => {
    const aggregated = aggregatePharmacyAvailability([
      {
        medicineId: 'm1',
        medicineName: 'Med A',
        pharmacies: [
          { pharmacyId: 'p1', pharmacyName: 'Alpha', distanceKm: 2, availableQuantity: 5 },
          { pharmacyId: 'p2', pharmacyName: 'Beta', distanceKm: 1, availableQuantity: 3 },
        ],
      },
      {
        medicineId: 'm2',
        medicineName: 'Med B',
        pharmacies: [{ pharmacyId: 'p1', pharmacyName: 'Alpha', distanceKm: 2, availableQuantity: 2 }],
      },
    ])

    assert.equal(aggregated[0].pharmacyId, 'p1')
    assert.equal(aggregated[0].fullMatch, true)
    assert.equal(aggregated[1].fullMatch, false)
  })
})