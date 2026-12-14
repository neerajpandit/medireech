import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildMedicineSearchParams, parseMedicineSearchParams } from './medicineSearchParams.js'

describe('parseMedicineSearchParams', () => {
  it('reads q and pagination from URLSearchParams', () => {
    const params = new URLSearchParams('q=dolo&page=2&sortBy=name&sortOrder=asc')
    const parsed = parseMedicineSearchParams(params)
    assert.equal(parsed.q, 'dolo')
    assert.equal(parsed.page, 2)
    assert.equal(parsed.sortBy, 'name')
    assert.equal(parsed.sortOrder, 'asc')
    assert.equal(parsed.canSearch, true)
  })

  it('rejects short queries', () => {
    const parsed = parseMedicineSearchParams(new URLSearchParams('q=pa'))
    assert.equal(parsed.canSearch, false)
    const ok = parseMedicineSearchParams(new URLSearchParams('q=par'))
    assert.equal(ok.canSearch, true)
  })

  it('builds round-trip query strings', () => {
    const built = buildMedicineSearchParams({
      q: 'paracetamol',
      page: 2,
      sortBy: 'name',
      sortOrder: 'asc',
      dosageForm: 'TABLET',
    })
    assert.equal(built.get('q'), 'paracetamol')
    assert.equal(built.get('page'), '2')
    assert.equal(built.get('dosageForm'), 'TABLET')
  })
})