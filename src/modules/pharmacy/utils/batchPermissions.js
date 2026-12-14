import { ROLES } from '../../../constants/roles.js'
import { staffCanManageInventory } from './pharmacyStaffAccess.js'

export function canViewBatches(actor) {
  if (!actor?.role) return false
  return [ROLES.PHARMACY_OWNER, ROLES.PHARMACY_STAFF].includes(actor.role)
}

export function canManageBatches(actor) {
  if (!actor?.role) return { ok: false, reason: 'Not signed in.' }
  if (actor.role === ROLES.PHARMACY_OWNER) return { ok: true }
  if (actor.role === ROLES.PHARMACY_STAFF) {
    if (staffCanManageInventory(actor)) {
      return { ok: true }
    }
    return { ok: false, reason: 'Inventory management permission is required.' }
  }
  return { ok: false, reason: 'Pharmacy role required.' }
}

export function canAdjustBatchStock(actor) {
  return canManageBatches(actor)
}
