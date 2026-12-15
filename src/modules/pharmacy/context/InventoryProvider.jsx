import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { canManageBatches } from '../utils/batchPermissions'
import { canEditInventorySettings } from '../utils/inventoryPermissions'
import { pharmacyInventorySettingsSchema } from '../utils/inventorySchemas'
import { findPharmacySkuDuplicate } from '../utils/inventorySearchHelpers'
import { canRecordStockMovement } from '../utils/stockMovementPermissions'
<<<<<<< HEAD
import { flattenInventoryList, mapStockMovementFromApi, toInventoryBatchPayload, toStockAdjustmentPayload } from '../utils/pharmacyMappers'
=======
import {
  flattenInventoryList,
  mapStockMovementFromApi,
  toInventoryBatchPayload,
  toPharmacyLocalMedicineApi,
  toInventorySettingsPayload,
  toStockAdjustmentPayload,
} from '../utils/pharmacyMappers'
>>>>>>> origin/feature/frontend-integration

const InventoryContext = createContext(null)

function messageFromError(error) {
  return error?.message ?? 'Could not load inventory.'
}

export function InventoryProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [medicines, setMedicines] = useState([])
  const [batches, setBatches] = useState([])
  const [movements, setMovements] = useState([])
<<<<<<< HEAD
  const [settingsById, setSettingsById] = useState({})

  const applyInventoryRows = useCallback((inventoryRows, movementRows, currentSettings = settingsById) => {
    const flattened = flattenInventoryList(inventoryRows)
    setMedicines(
      flattened.medicines.map((medicine) => ({
        ...medicine,
        ...(currentSettings[medicine.id] ?? {}),
      })),
    )
    setBatches(flattened.batches)
    setMovements(movementRows.map(mapStockMovementFromApi).filter(Boolean))
  }, [settingsById])
=======

  const applyInventoryRows = useCallback((inventoryRows, movementRows) => {
    const flattened = flattenInventoryList(inventoryRows)
    setMedicines(flattened.medicines)
    setBatches(flattened.batches)
    setMovements(movementRows.map(mapStockMovementFromApi).filter(Boolean))
  }, [])
>>>>>>> origin/feature/frontend-integration

  const loadFromApi = useCallback(async () => {
    const [inventoryResult, movementResult] = await Promise.all([
      pharmacyApi.listInventory({ limit: 100, sortBy: 'updatedAt', sortOrder: 'desc' }),
      pharmacyApi.listStockMovements({ limit: 100 }),
    ])
    applyInventoryRows(inventoryResult.data.inventory || [], movementResult.data.movements || [])
  }, [applyInventoryRows])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: messageFromError(error) }))
  }, [loadFromApi, loadState.status])

  const retryLoad = useCallback(() => {
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: messageFromError(error) }))
  }, [loadFromApi])

  const getMedicineById = useCallback(
    (medicineId) => medicines.find((medicine) => medicine.id === medicineId) ?? null,
    [medicines],
  )

  const getBatchById = useCallback(
    (batchId) => batches.find((batch) => batch.id === batchId) ?? null,
    [batches],
  )

  const getBatchesForMedicine = useCallback(
    (medicineId) => batches.filter((batch) => batch.medicineId === medicineId),
    [batches],
  )

  const getMovementById = useCallback(
    (movementId) => movements.find((movement) => movement.id === movementId) ?? null,
    [movements],
  )

  const getMovements = useCallback(() => movements, [movements])

  const recordStockMovement = useCallback(
    async (payload, actor) => {
      const permission = canRecordStockMovement(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      const medicine = medicines.find((item) => item.id === payload.medicineId)
      const batch = batches.find((item) => item.id === payload.batchId)
      if (!medicine || !batch) return { ok: false, error: 'Batch not found.' }

      try {
        await pharmacyApi.adjustStock(medicine.id, batch.id, toStockAdjustmentPayload(payload, batch))
        await loadFromApi()
        toast.success('Stock movement recorded')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to record stock movement')
        return { ok: false, error: error.message }
      }
    },
    [batches, loadFromApi, medicines],
  )

  const addMedicineWithBatch = useCallback(
<<<<<<< HEAD
    async ({ medicine, batch, lowStockThreshold, pharmacySku, notes, preferredSupplierId }, actor) => {
      const permission = canManageBatches(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      try {
        const result = await pharmacyApi.createInventory({
          medicineId: medicine.catalogueId || medicine.id,
          batch: toInventoryBatchPayload(batch),
        })
        const inventoryId = String(result.inventory.id)
        setSettingsById((current) => ({
          ...current,
          [inventoryId]: {
            lowStockThreshold,
            pharmacySku: pharmacySku?.trim() || null,
            notes: notes?.trim() || null,
            preferredSupplierId: preferredSupplierId?.trim() || null,
          },
        }))
        await loadFromApi()
        toast.success('Medicine added to inventory', { description: medicine.name })
        return { ok: true, medicineId: inventoryId }
=======
    async (
      { medicine, localMedicine, batch, lowStockThreshold, pharmacySku, notes, preferredSupplierId },
      actor,
    ) => {
      const permission = canManageBatches(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      const settingsPayload = canEditInventorySettings(actor).ok
        ? toInventorySettingsPayload({ lowStockThreshold, pharmacySku, notes, preferredSupplierId })
        : undefined

      try {
        const payload = {
          batch: toInventoryBatchPayload(batch),
          ...(settingsPayload ? { settings: settingsPayload } : {}),
        }

        if (localMedicine) {
          payload.medicine = toPharmacyLocalMedicineApi(localMedicine)
        } else {
          payload.medicineId = medicine.catalogueId || medicine.id
        }

        const result = await pharmacyApi.createInventory(payload)
        const inventoryId = String(result.inventory.id)
        const createdBatch = result.inventory.batches?.at(-1)
        await loadFromApi()
        toast.success('Medicine added to inventory', { description: medicine.name })
        return {
          ok: true,
          medicineId: inventoryId,
          inventoryId,
          batchId: createdBatch?.id ? String(createdBatch.id) : null,
        }
>>>>>>> origin/feature/frontend-integration
      } catch (error) {
        toast.error(error.message ?? 'Unable to add medicine')
        return { ok: false, error: error.message }
      }
    },
    [loadFromApi],
  )

  const addBatch = useCallback(
    async (medicineId, batchInput, actor) => {
      const permission = canManageBatches(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      const medicine = medicines.find((item) => item.id === medicineId)
      if (!medicine?.catalogueId) return { ok: false, error: 'Medicine not found.' }

      try {
        const result = await pharmacyApi.createInventory({
          medicineId: medicine.catalogueId,
          batch: toInventoryBatchPayload(batchInput),
        })
<<<<<<< HEAD
        const created = result.inventory.batches?.at(-1)
        await loadFromApi()
        toast.success('Batch added', { description: batchInput.batchNumber })
        return { ok: true, batchId: created?.id ? String(created.id) : null }
=======
        const inventoryId = String(result.inventory.id)
        const created = result.inventory.batches?.at(-1)
        await loadFromApi()
        toast.success('Batch added', { description: batchInput.batchNumber })
        return {
          ok: true,
          inventoryId,
          batchId: created?.id ? String(created.id) : null,
        }
>>>>>>> origin/feature/frontend-integration
      } catch (error) {
        toast.error(error.message ?? 'Unable to add batch')
        return { ok: false, error: error.message }
      }
    },
    [loadFromApi, medicines],
  )

  const updateBatchDetails = useCallback(
    async (batchId, updates, actor) => {
      const permission = canManageBatches(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      const existing = batches.find((batch) => batch.id === batchId)
      if (!existing) return { ok: false, error: 'Batch not found.' }

      try {
        await pharmacyApi.updateBatch(existing.medicineId, batchId, {
          expiryDate: updates.expiryDate,
          unitPrice: updates.sellingPrice == null ? undefined : Number(updates.sellingPrice),
          mrp: updates.mrp == null ? undefined : Number(updates.mrp),
<<<<<<< HEAD
          purchasePrice: updates.purchasePrice == null || updates.purchasePrice === '' ? undefined : Number(updates.purchasePrice),
=======
          purchasePrice:
            updates.purchasePrice == null || updates.purchasePrice === ''
              ? undefined
              : Number(updates.purchasePrice),
>>>>>>> origin/feature/frontend-integration
        })
        await loadFromApi()
        toast.success('Batch updated')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to update batch')
        return { ok: false, error: error.message }
      }
    },
    [batches, loadFromApi],
  )

<<<<<<< HEAD
  const updateMedicineThreshold = useCallback((medicineId, lowStockThreshold) => {
    setSettingsById((current) => ({ ...current, [medicineId]: { ...current[medicineId], lowStockThreshold } }))
    setMedicines((current) =>
      current.map((medicine) => (medicine.id === medicineId ? { ...medicine, lowStockThreshold } : medicine)),
    )
    return { ok: true }
  }, [])

  const updateInventorySettings = useCallback(
    (medicineId, settings, actor) => {
=======
  const updateInventorySettings = useCallback(
    async (medicineId, settings, actor) => {
>>>>>>> origin/feature/frontend-integration
      const permission = canEditInventorySettings(actor)
      if (!permission.ok) return { ok: false, error: permission.reason }

      const parsed = pharmacyInventorySettingsSchema.safeParse(settings)
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid inventory settings.' }
      }

      const medicine = medicines.find((item) => item.id === medicineId)
      if (!medicine) return { ok: false, error: 'Medicine not found.' }

      const pharmacySku = parsed.data.pharmacySku?.trim() || null
<<<<<<< HEAD
      const notes = parsed.data.notes?.trim() || null
      const preferredSupplierId = parsed.data.preferredSupplierId?.trim() || null

=======
>>>>>>> origin/feature/frontend-integration
      if (pharmacySku && findPharmacySkuDuplicate(medicines, pharmacySku, medicineId)) {
        return { ok: false, error: 'This pharmacy SKU is already assigned to another medicine.' }
      }

<<<<<<< HEAD
      const nextSettings = {
        lowStockThreshold: parsed.data.lowStockThreshold,
        pharmacySku,
        notes,
        preferredSupplierId,
      }
      setSettingsById((current) => ({ ...current, [medicineId]: nextSettings }))
      setMedicines((current) =>
        current.map((item) => (item.id === medicineId ? { ...item, ...nextSettings } : item)),
      )
      toast.success('Inventory settings saved locally')
      return { ok: true }
    },
    [medicines],
=======
      try {
        await pharmacyApi.updateInventorySettings(medicineId, toInventorySettingsPayload(parsed.data))
        await loadFromApi()
        toast.success('Inventory settings saved')
        return { ok: true }
      } catch (error) {
        return { ok: false, error: error.message ?? 'Unable to save inventory settings.' }
      }
    },
    [loadFromApi, medicines],
  )

  const updateMedicineThreshold = useCallback(
    (medicineId, lowStockThreshold, actor) =>
      updateInventorySettings(medicineId, { lowStockThreshold }, actor),
    [updateInventorySettings],
>>>>>>> origin/feature/frontend-integration
  )

  const adjustBatchStock = useCallback(
    (payload, actor) => {
      const batch = batches.find((item) => item.id === payload.batchId)
      if (!batch) return { ok: false, error: 'Batch not found.' }
      return recordStockMovement(
        {
          medicineId: batch.medicineId,
          batchId: batch.id,
          movementType: payload.type === 'add' ? 'STOCK_FOUND' : 'STOCK_LOSS',
          quantity: payload.quantity,
          reason: payload.reason,
          notes: payload.notes,
        },
        actor,
      )
    },
    [batches, recordStockMovement],
  )

  const value = useMemo(
    () => ({
      loadState,
      medicines,
      batches,
      movements,
      ensureLoaded,
      retryLoad,
      getMedicineById,
      getBatchById,
      getBatchesForMedicine,
      getMovements,
      getMovementById,
      recordStockMovement,
      addMedicineWithBatch,
      addBatch,
      updateBatchDetails,
      updateMedicineThreshold,
      updateInventorySettings,
      adjustBatchStock,
      inventoryCatalogueIds: medicines.map((medicine) => medicine.catalogueId).filter(Boolean),
    }),
    [
      loadState,
      medicines,
      batches,
      movements,
      ensureLoaded,
      retryLoad,
      getMedicineById,
      getBatchById,
      getBatchesForMedicine,
      getMovements,
      getMovementById,
      recordStockMovement,
      addMedicineWithBatch,
      addBatch,
      updateBatchDetails,
      updateMedicineThreshold,
      updateInventorySettings,
      adjustBatchStock,
    ],
  )

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}

export function useInventory() {
  const context = useContext(InventoryContext)
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider')
  }
  return context
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/feature/frontend-integration
