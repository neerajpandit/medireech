import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { customerRoutePaths, medicinesSearchUrl } from './customerRoutePaths.js'

describe('customerRoutePaths', () => {
  it('builds stable public paths', () => {
    assert.equal(customerRoutePaths.home, '/')
    assert.equal(customerRoutePaths.medicines, '/medicines')
    assert.equal(customerRoutePaths.medicineDetail('abc123'), '/medicines/abc123')
    assert.equal(customerRoutePaths.pharmacyDetail('def456'), '/pharmacies/def456')
  })

  it('builds shareable medicine search URLs', () => {
    assert.equal(medicinesSearchUrl('  para '), '/medicines?q=para')
    assert.equal(medicinesSearchUrl('a'), '/medicines')
    assert.equal(medicinesSearchUrl('dolo', { page: 2 }), '/medicines?q=dolo&page=2')
  })
})