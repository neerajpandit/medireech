import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ROLES } from '../../../constants/roles.js'
import { staffCanManageInventory } from './pharmacyStaffAccess.js'
import { canManageBatches } from './batchPermissions.js'

describe('pharmacyStaffAccess', () => {
  it('allows staff with inventory:manage to manage batches', () => {
    const actor = { role: ROLES.PHARMACY_STAFF, staffPermissions: ['inventory:manage'] }
    assert.equal(staffCanManageInventory(actor), true)
    assert.equal(canManageBatches(actor).ok, true)
  })

  it('defaults to inventory access when staff permissions are empty', () => {
    const actor = { role: ROLES.PHARMACY_STAFF, staffPermissions: [] }
    assert.equal(staffCanManageInventory(actor), true)
  })

  it('denies batch management when inventory permission is missing', () => {
    const actor = { role: ROLES.PHARMACY_STAFF, staffPermissions: ['reservation:manage'] }
    assert.equal(canManageBatches(actor).ok, false)
  })
})