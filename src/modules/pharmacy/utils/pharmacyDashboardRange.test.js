import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { resolvePharmacyDashboardQueryRange } from './pharmacyDashboardRange.js'

describe('resolvePharmacyDashboardQueryRange', () => {
  const anchor = new Date('2026-06-15T12:00:00.000Z')

  it('returns last 30 days by default preset mapping', () => {
    const range = resolvePharmacyDashboardQueryRange('last30', '', '', anchor)
    assert.ok(range.fromDate)
    assert.ok(range.toDate)
    assert.ok(range.fromDate < range.toDate)
  })

  it('requires both custom bounds', () => {
    assert.equal(resolvePharmacyDashboardQueryRange('custom', '2026-06-01', '', anchor), null)
  })

  it('builds custom ISO range', () => {
    const range = resolvePharmacyDashboardQueryRange('custom', '2026-06-01', '2026-06-10', anchor)
    assert.ok(range.fromDate.startsWith('2026-06-01'))
    assert.ok(range.toDate.includes('2026-06-10'))
  })
})