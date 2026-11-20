/** Deterministic opening movements seeded once from initial mock batches (not re-applied on each load in provider). */
export function buildOpeningMovementsFromBatches(batches) {
  return batches.map((batch) => {
    const quantity = batch.receivedQuantity ?? batch.physicalQuantity ?? 0
    const movementDate = batch.receivedDate ?? batch.createdAt ?? '2026-01-15T10:00:00.000Z'
    return {
      id: `mov_open_${batch.id}`,
      pharmacyId: null,
      branchId: null,
      medicineId: batch.medicineId,
      batchId: batch.id,
      movementType: 'OPENING_STOCK',
      direction: 'IN',
      quantity,
      quantityBefore: 0,
      quantityAfter: quantity,
      movementDate,
      referenceType: null,
      referenceId: null,
      reason: 'Opening balance (mock seed)',
      notes: 'Seeded once for IM-5 ledger; does not replay on reload.',
      performedBy: 'Mock seed',
      performedByRole: 'SYSTEM',
      createdAt: movementDate,
    }
  })
}

export function createMovementId() {
  return `mov_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
