import { ROLES } from '../../../constants/roles'
import { isPharmacyOwner } from './pharmacyStaffAccess'

/** Pharmacy inventory metadata edits (SKU, threshold, notes) — owner only. */
export function canEditInventorySettings(actor) {
  if (!actor?.role) return { ok: false, reason: 'Not signed in.' }
  if (isPharmacyOwner(actor)) return { ok: true }
  if (actor.role === ROLES.PHARMACY_STAFF) {
    return { ok: false, reason: 'Only the pharmacy owner can change inventory settings.' }
  }
  return { ok: false, reason: 'Pharmacy role required.' }
}

export function canViewInventory(actor) {
  if (!actor?.role) return false
  return [ROLES.PHARMACY_OWNER, ROLES.PHARMACY_STAFF].includes(actor.role)
}
