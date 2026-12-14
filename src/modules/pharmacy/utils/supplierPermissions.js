import { ROLES } from '../../../constants/roles.js'
import { isPharmacyOwner, staffCanManageInventory } from './pharmacyStaffAccess.js'

export function canViewSuppliers(actor) {
  if (!actor?.role) return false
  if (actor.role === ROLES.PHARMACY_OWNER) return true
  if (actor.role === ROLES.PHARMACY_STAFF) return staffCanManageInventory(actor)
  return false
}

export function canManageSuppliers(actor) {
  if (!actor?.role) return { ok: false, reason: 'Not signed in.' }
  if (isPharmacyOwner(actor) || staffCanManageInventory(actor)) {
    return { ok: true }
  }
  return { ok: false, reason: 'Supplier management permission is required.' }
}

export function canDeactivateSuppliers(actor) {
  if (!actor?.role) return { ok: false, reason: 'Not signed in.' }
  if (isPharmacyOwner(actor)) return { ok: true }
  return { ok: false, reason: 'Only the pharmacy owner can deactivate suppliers.' }
}