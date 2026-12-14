import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { shouldAttemptTokenRefresh, shouldSkipAuthRefresh } from './authRefreshPolicy.js'

describe('authRefreshPolicy', () => {
  it('skips refresh endpoint and login', () => {
    assert.equal(shouldSkipAuthRefresh({ url: '/auth/login' }), true)
    assert.equal(shouldSkipAuthRefresh({ url: '/auth/refresh' }), true)
    assert.equal(shouldSkipAuthRefresh({ url: '/inventory/my-pharmacy' }), false)
  })

  it('does not refresh on 403', () => {
    assert.equal(shouldAttemptTokenRefresh(403, { url: '/inventory/my-pharmacy' }), false)
  })

  it('attempts refresh on protected 401', () => {
    assert.equal(shouldAttemptTokenRefresh(401, { url: '/inventory/my-pharmacy' }), true)
  })
})