import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { requiresPrescription, suggestionLine } from './medicineDisplay.js'

describe('medicineDisplay', () => {
  it('flags prescription and scheduled types', () => {
    assert.equal(requiresPrescription('OTC'), false)
    assert.equal(requiresPrescription('PRESCRIPTION_REQUIRED'), true)
    assert.equal(requiresPrescription('SCHEDULED'), true)
  })

  it('formats autocomplete suggestion lines', () => {
    const line = suggestionLine({
      name: 'Dolo 650',
      brandName: 'Dolo',
      strength: '650 mg',
      dosageForm: 'TABLET',
    })
    assert.match(line, /Dolo 650/)
    assert.match(line, /Tablet/)
  })
})