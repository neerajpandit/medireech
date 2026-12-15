import { useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { toast } from 'sonner'
import { useAuth } from '../../../hooks/useAuth'
import { MOVEMENT_TYPES } from '../../../constants/stockMovements'
import { formatDate, formatNumber } from '../../../utils/format'
import { routePaths } from '../../../routes/routePaths'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { medicineToInventoryCatalogueItem } from '../../admin/utils/medicineCatalogueAdapter'
import { CategoryBreadcrumb } from '../components/catalogue/CategoryBreadcrumb'
import { BatchViewDrawer } from '../components/inventory/BatchViewDrawer'
import { MedicineBatchSection } from '../components/inventory/MedicineBatchSection'
import { ExpiryStatusBadge } from '../components/inventory/ExpiryStatusBadge'
import { InventorySettingsModal } from '../components/inventory/InventorySettingsModal'
import { StockAdjustmentModal } from '../components/inventory/StockAdjustmentModal'
import { StockStatusBadge } from '../components/inventory/StockStatusBadge'
<<<<<<< HEAD
import { useInventory } from '../context/InventoryProvider'
=======
import { getEffectiveLowStockThreshold } from '../../../config/inventory'
import { useInventory } from '../context/InventoryProvider'
import { useSuppliers } from '../context/SuppliersProvider'
>>>>>>> origin/feature/frontend-integration
import { canManageBatches } from '../utils/batchPermissions'
import {
  getMedicineAvailableStock,
  getMedicineExpiryStatus,
  getMedicinePhysicalTotal,
  getMedicineQuarantinedTotal,
  getMedicineReservedTotal,
  getMedicineStockStatus,
  getNearestExpiry,
  medicineHasQuarantineData,
} from '../utils/inventoryCalculations'
import { canEditInventorySettings } from '../utils/inventoryPermissions'

export function MedicineDetailsPage() {
  const { medicineId } = useParams()
  const location = useLocation()
  const user = useAuth()
  const {
    ensureLoaded,
    loadState,
    getMedicineById,
    getBatchesForMedicine,
    batches,
    recordStockMovement,
    updateInventorySettings,
  } = useInventory()
<<<<<<< HEAD
=======
  const { ensureLoaded: ensureSuppliersLoaded, getSupplierById } = useSuppliers()
>>>>>>> origin/feature/frontend-integration
  const { ensureLoaded: ensureCatalogueLoaded, getMedicineById: getCatalogueMedicine, categories } =
    useMedicineCatalogue()

  const [viewBatch, setViewBatch] = useState(null)
  const [adjustBatch, setAdjustBatch] = useState(null)
  const [pendingAdjustment, setPendingAdjustment] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsError, setSettingsError] = useState('')
  const [adjustmentSubmitting, setAdjustmentSubmitting] = useState(false)

  useEffect(() => {
    ensureLoaded()
    ensureCatalogueLoaded()
<<<<<<< HEAD
  }, [ensureLoaded, ensureCatalogueLoaded])
=======
    ensureSuppliersLoaded()
  }, [ensureLoaded, ensureCatalogueLoaded, ensureSuppliersLoaded])
>>>>>>> origin/feature/frontend-integration

  useEffect(() => {
    if (location.hash === '#batches') {
      document.getElementById('batches')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.hash, loadState.status])

  const medicine = getMedicineById(medicineId)
<<<<<<< HEAD
=======
  const preferredSupplier = medicine?.preferredSupplierId ? getSupplierById(medicine.preferredSupplierId) : null
>>>>>>> origin/feature/frontend-integration
  const catalogueMedicine = medicine ? getCatalogueMedicine(medicine.catalogueId) : null
  const catalogueView = catalogueMedicine
    ? medicineToInventoryCatalogueItem(catalogueMedicine, categories)
    : null

  const medicineBatchRecords = useMemo(
    () => getBatchesForMedicine(medicineId),
    [getBatchesForMedicine, medicineId],
  )

  const editPermission = canEditInventorySettings(user)
  const batchManagePermission = canManageBatches(user)

  if (loadState.status === 'success' && !medicine) {
    return <Navigate to={routePaths.pharmacy.inventory} replace />
  }

  if (!medicine) return null

  const available = getMedicineAvailableStock(medicine.id, batches)
  const physical = getMedicinePhysicalTotal(medicine.id, batches)
  const reserved = getMedicineReservedTotal(medicine.id, batches)
  const quarantined = getMedicineQuarantinedTotal(medicine.id, batches)
  const showQuarantine = medicineHasQuarantineData(medicine.id, batches)
  const stockStatus = getMedicineStockStatus(medicine, batches)
  const expiryStatus = getMedicineExpiryStatus(medicine, batches)
  const nearestExpiry = getNearestExpiry(medicine.id, batches)

  const displayName = medicine.name || catalogueView?.name || '—'
  const displayBrand = medicine.brand || catalogueView?.brand || '—'
  const displayStrength = medicine.strength || catalogueView?.strength || '—'

  const confirmAdjustment = async () => {
    if (!pendingAdjustment || adjustmentSubmitting) return
    setAdjustmentSubmitting(true)
    const result = await recordStockMovement(
      {
        medicineId: medicine.id,
        batchId: pendingAdjustment.batchId,
        movementType: pendingAdjustment.movementType,
        direction: pendingAdjustment.direction,
        quantity: Number(pendingAdjustment.quantity),
        reason: pendingAdjustment.reason,
        notes: pendingAdjustment.notes,
        idempotencyKey: pendingAdjustment.idempotencyKey,
      },
      user,
    )
    setAdjustmentSubmitting(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setPendingAdjustment(null)
  }

<<<<<<< HEAD
  const saveSettings = (values) => {
    setSettingsError('')
    const result = updateInventorySettings(medicine.id, values, user)
=======
  const saveSettings = async (values) => {
    setSettingsError('')
    const result = await updateInventorySettings(medicine.id, values, user)
>>>>>>> origin/feature/frontend-integration
    if (!result.ok) {
      setSettingsError(result.error)
      return
    }
    setSettingsOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={displayName}
        description={`${displayBrand} · ${displayStrength} · Catalogue ${medicine.catalogueId}`}
        actions={
          <>
            <StockStatusBadge status={stockStatus} />
            {expiryStatus !== 'NORMAL' ? <ExpiryStatusBadge status={expiryStatus} /> : null}
            <Button variant="outline" onClick={() => setSettingsOpen(true)}>
              Edit inventory settings
            </Button>
            {batchManagePermission.ok ? (
              <Button to={routePaths.pharmacy.addBatch(medicine.id)}>Add batch</Button>
            ) : null}
            <Button variant="ghost" to={routePaths.pharmacy.inventory}>
              Back to inventory
            </Button>
          </>
        }
      />

      <Card title="Medicine information">
        <p className="mb-4 text-sm text-muted">
          Catalogue-owned fields are read-only. Updates happen in the platform catalogue (Super Admin).
        </p>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Brand</dt>
            <dd className="font-medium text-ink">{displayBrand}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Generic name</dt>
            <dd className="font-medium text-ink">{catalogueView?.genericName ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Composition</dt>
            <dd className="font-medium text-ink">{catalogueView?.composition ?? medicine.composition}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-muted">Category</dt>
            <dd className="font-medium text-ink">
              <CategoryBreadcrumb
                categoryId={catalogueView?.therapeuticCategoryId}
                categories={categories}
              />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Dosage form</dt>
            <dd className="font-medium text-ink">{catalogueView?.dosageFormLabel ?? medicine.dosageForm}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Strength</dt>
            <dd className="font-medium text-ink">{displayStrength}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Manufacturer</dt>
            <dd className="font-medium text-ink">{catalogueView?.manufacturer ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Pack size</dt>
            <dd className="font-medium text-ink">{catalogueView?.packSizeLabel ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Base unit</dt>
            <dd className="font-medium text-ink">{catalogueView?.baseUnit ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Route of administration</dt>
            <dd className="font-medium text-ink">{catalogueView?.routeOfAdministration ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Storage</dt>
            <dd className="font-medium text-ink">{catalogueView?.storageRequirements ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Prescription classification</dt>
            <dd className="font-medium text-ink">
              {catalogueView?.prescriptionCategory ?? medicine.prescriptionCategory}
            </dd>
          </div>
        </dl>
      </Card>

      <Card title="Pharmacy inventory settings">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Pharmacy SKU</dt>
            <dd className="font-medium text-ink">{medicine.pharmacySku ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Minimum stock threshold</dt>
<<<<<<< HEAD
            <dd className="font-medium text-ink">{formatNumber(medicine.lowStockThreshold)}</dd>
=======
            <dd className="font-medium text-ink">{formatNumber(getEffectiveLowStockThreshold(medicine))}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Preferred supplier</dt>
            <dd className="font-medium text-ink">
              {preferredSupplier?.name ?? (medicine.preferredSupplierId ? 'Supplier unavailable' : '—')}
            </dd>
>>>>>>> origin/feature/frontend-integration
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-muted">Internal notes</dt>
            <dd className="font-medium text-ink">{medicine.notes ?? '—'}</dd>
          </div>
        </dl>
<<<<<<< HEAD
        <p className="mt-3 text-xs text-muted">
          Preferred supplier selection depends on supplier data (IM-6). Not configured in mock inventory.
        </p>
=======
>>>>>>> origin/feature/frontend-integration
      </Card>

      <Card title="Stock summary">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-sm text-muted">Physical stock</dt>
            <dd className="text-lg font-semibold tabular-nums text-ink">{formatNumber(physical)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Reserved stock</dt>
            <dd className="text-lg font-semibold tabular-nums text-ink">{formatNumber(reserved)}</dd>
          </div>
          {showQuarantine ? (
            <div>
              <dt className="text-sm text-muted">Quarantined stock</dt>
              <dd className="text-lg font-semibold tabular-nums text-ink">{formatNumber(quarantined)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-sm text-muted">Available stock</dt>
            <dd className="text-lg font-semibold tabular-nums text-primary">{formatNumber(available)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Active batches</dt>
            <dd className="font-medium text-ink">{medicineBatchRecords.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Nearest valid expiry</dt>
            <dd className="font-medium text-ink">{nearestExpiry ? formatDate(nearestExpiry) : '—'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-muted">Expiry summary</dt>
            <dd>
              <ExpiryStatusBadge status={expiryStatus} />
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">
          Reserved quantities are mock batch fields and are not synchronized with the reservations module.
          Expired batches contribute zero available stock.
        </p>
      </Card>

      <div id="batches">
      <Card
        title="Batch summary"
        description="Each batch maintains its own expiry, pricing and quantities."
        padded={false}
        action={
          batchManagePermission.ok ? (
            <Button size="sm" variant="outline" to={routePaths.pharmacy.addBatch(medicine.id)}>
              Add batch
            </Button>
          ) : null
        }
      >
        <MedicineBatchSection
          medicineId={medicine.id}
          batches={medicineBatchRecords}
          canManage={batchManagePermission.ok}
          onView={setViewBatch}
          onAdjust={setAdjustBatch}
          emptyTitle="No batches yet"
          emptyDescription="Add a batch to start tracking stock for this medicine."
        />
      </Card>
      </div>

      <BatchViewDrawer
        open={Boolean(viewBatch)}
        batch={viewBatch}
        medicine={medicine}
        canManage={batchManagePermission.ok}
        onAdjust={setAdjustBatch}
        onClose={() => setViewBatch(null)}
      />

      <StockAdjustmentModal
        open={Boolean(adjustBatch)}
        batch={adjustBatch}
        submitting={adjustmentSubmitting}
        onClose={() => setAdjustBatch(null)}
        onConfirm={(values) => {
          if (!adjustBatch || adjustmentSubmitting) return
          const direction =
            values.movementType === MOVEMENT_TYPES.STOCK_CORRECTION
              ? values.direction
              : values.movementType === MOVEMENT_TYPES.STOCK_FOUND
                ? 'IN'
                : 'OUT'
          const payload = {
            medicineId: medicine.id,
            batchId: adjustBatch.id,
            movementType: values.movementType,
            direction,
            quantity: Number(values.quantity),
            reason: values.reason,
            notes: values.notes,
            idempotencyKey: `adj_${adjustBatch.id}_${values.movementType}_${values.quantity}_${Date.now()}`,
          }
          setAdjustBatch(null)
          if (direction === 'IN') {
            setAdjustmentSubmitting(true)
            recordStockMovement(payload, user)
              .then((result) => {
                if (!result.ok) toast.error(result.error)
              })
              .finally(() => setAdjustmentSubmitting(false))
            return
          }
          setPendingAdjustment({ batchId: adjustBatch.id, ...values, direction, idempotencyKey: payload.idempotencyKey })
        }}
      />

      <InventorySettingsModal
        open={settingsOpen}
        medicine={medicine}
        canEdit={editPermission.ok}
        saveError={settingsError}
        onClose={() => {
          setSettingsOpen(false)
          setSettingsError('')
        }}
        onSave={saveSettings}
      />

      <ConfirmDialog
        open={Boolean(pendingAdjustment)}
        title="Confirm stock adjustment?"
        description={
          pendingAdjustment
            ? `${pendingAdjustment.direction === 'IN' ? 'Increase' : 'Decrease'} ${pendingAdjustment.quantity} units (${pendingAdjustment.movementType}). A ledger entry will be appended. Reason: ${pendingAdjustment.reason}`
            : undefined
        }
        confirmLabel="Confirm adjustment"
        onConfirm={confirmAdjustment}
        onClose={() => setPendingAdjustment(null)}
      />
    </div>
  )
}
