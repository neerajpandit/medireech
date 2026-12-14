import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildGoogleMapsDirectionsUrl, formatDiscountPercent } from './pharmacyMaps.js'

describe('pharmacyMaps', () => {
  it('builds directions url from address', () => {
    const url = buildGoogleMapsDirectionsUrl({
      address: { addressLine: '12 MG Road', city: 'Bengaluru', pincode: '560001' },
    })
    assert.ok(url?.includes('google.com/maps'))
    assert.ok(url?.includes(encodeURIComponent('12 MG Road')))
  })

  it('formats discount when present', () => {
    assert.equal(formatDiscountPercent(12.4), '12% off')
    assert.equal(formatDiscountPercent(0), null)
  })
})