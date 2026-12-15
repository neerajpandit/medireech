<<<<<<< HEAD
import { ROLES } from '../../../constants/roles'

/**
 * PHARMACIST is not defined in central role constants; owner and staff map to full vs read-only batch ops.
 */
=======
import { ROLES } from '../../../constants/roles.js'
import { staffCanManageInventory } from './pharmacyStaffAccess.js'

>>>>>>> origin/feature/frontend-integration
export function canViewBatches(actor) {
  if (!actor?.role) return false
  return [ROLES.PHARMACY_OWNER, ROLES.PHARMACY_STAFF].includes(actor.role)
}

export function canManageBatches(actor) {
  if (!actor?.role) return { ok: false, reason: 'Not signed in.' }
  if (actor.role === ROLES.PHARMACY_OWNER) return { ok: true }
  if (actor.role === ROLES.PHARMACY_STAFF) {
<<<<<<< HEAD
    return { ok: false, reason: 'Batch changes require pharmacy owner access in this mock build.' }
=======
    if (staffCanManageInventory(actor)) {
      return { ok: true }
    }
    return { ok: false, reason: 'Inventory management permission is required.' }
>>>>>>> origin/feature/frontend-integration
  }
  return { ok: false, reason: 'Pharmacy role required.' }
}

export function canAdjustBatchStock(actor) {
  return canManageBatches(actor)
}
