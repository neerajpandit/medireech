import { canAdjustBatchStock, canViewBatches } from './batchPermissions'

export function canViewStockMovements(actor) {
  return canViewBatches(actor)
}

export function canRecordStockMovement(actor) {
  return canAdjustBatchStock(actor)
}
