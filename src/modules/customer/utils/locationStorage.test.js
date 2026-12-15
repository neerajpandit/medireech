import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseStoredCustomerLocation, serializeCustomerLocation } from './locationStorage.js'

describe('customer location storage', () => {
  it('parses valid coordinates', () => {
    const value = parseStoredCustomerLocation(
      JSON.stringify({ latitude: 28.61, longitude: 77.2, label: 'Delhi' }),
    )
    assert.deepEqual(value, {
      latitude: 28.61,
      longitude: 77.2,
      label: 'Delhi',
      capturedAt: null,
    })
  })

  it('rejects invalid coordinates', () => {
    assert.equal(parseStoredCustomerLocation(JSON.stringify({ latitude: 200, longitude: 0 })), null)
    assert.equal(parseStoredCustomerLocation('not-json'), null)
  })

  it('serializes for session storage', () => {
    const json = serializeCustomerLocation({
      latitude: 12.9,
      longitude: 77.6,
      label: 'Current location',
    })
    const parsed = JSON.parse(json)
    assert.equal(parsed.latitude, 12.9)
    assert.equal(parsed.longitude, 77.6)
    assert.equal(parsed.label, 'Current location')
    assert.ok(parsed.capturedAt)
  })
})