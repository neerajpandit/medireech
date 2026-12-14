import assert from 'node:assert/strict'
import { describe, it, mock } from 'node:test'
import {
  applyApiValidationErrors,
  formatApiErrorMessage,
  mapApiFieldToFormField,
  normalizeApiError,
} from './apiError.js'

describe('formatApiErrorMessage', () => {
  it('returns the base message when there are no field errors', () => {
    assert.equal(formatApiErrorMessage({ message: 'Supplier not found', errors: [] }), 'Supplier not found')
  })

  it('joins validation field messages when the API message is generic', () => {
    const message = formatApiErrorMessage({
      message: 'Validation failed',
      errors: [
        { field: 'name', message: '"name" is not allowed to be empty' },
        { field: 'email', message: '"email" must be a valid email' },
      ],
    })
    assert.match(message, /name/)
    assert.match(message, /email/)
    assert.match(message, /·/)
  })
})

describe('normalizeApiError', () => {
  it('rewrites generic validation messages using field errors', () => {
    const normalized = normalizeApiError({
      response: {
        status: 400,
        data: {
          message: 'Validation failed',
          errors: [{ field: 'gstin', message: '"gstin" length must be less than or equal to 15 characters long' }],
        },
      },
    })
    assert.match(normalized.message, /gstin/i)
    assert.equal(normalized.errors.length, 1)
  })
})

describe('applyApiValidationErrors', () => {
  it('maps nested API paths onto form fields', () => {
    const setError = mock.fn()
    applyApiValidationErrors(
      setError,
      {
        errors: [{ field: 'address.pincode', message: 'Enter a valid pincode' }],
      },
      { 'address.pincode': 'pincode' },
    )
    assert.equal(setError.mock.calls.length, 1)
    assert.deepEqual(setError.mock.calls[0].arguments, [
      'pincode',
      { type: 'server', message: 'Enter a valid pincode' },
    ])
  })

  it('resolves body-prefixed fields', () => {
    assert.equal(mapApiFieldToFormField('body.email'), 'email')
  })
})