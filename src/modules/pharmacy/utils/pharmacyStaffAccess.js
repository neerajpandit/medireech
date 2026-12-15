import { ROLES } from '../../../constants/roles.js'

const INVENTORY_MANAGE = 'inventory:manage'

/** Mirrors backend inventoryAccess staffCanManageInventory default behaviour. */
export function staffCanManageInventory(actor) {
  if (!actor || actor.role !== ROLES.PHARMACY_STAFF) {
    return false
  }

  const permissions = actor.staffPermissions
  if (!permissions || permissions.length === 0) {
    return true
  }

  return permissions.includes(INVENTORY_MANAGE)
}

export function isPharmacyOwner(actor) {
  return actor?.role === ROLES.PHARMACY_OWNER
}