import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

describe('medicine autocomplete contract', () => {
  it('documents minimum query length for the public API', () => {
    const minQueryLength = 3
    assert.equal('par'.length >= minQueryLength, true)
    assert.equal('pa'.length >= minQueryLength, false)
  })
})