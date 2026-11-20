import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { toDateInputValue } from '../../../utils/format'
import { BatchFormFields } from '../components/inventory/BatchFormFields'
import { useInventory } from '../context/InventoryProvider'
import { canManageBatches } from '../utils/batchPermissions'
import { enrichBatchRow, isBatchExpired } from '../utils/inventoryCalculations'
import { batchEditSchema } from '../utils/inventorySchemas'

export function EditBatchPage() {
  const { medicineId, batchId } = useParams()
  const navigate = useNavigate()
  const user = useAuth()
  const { ensureLoaded, loadState, getMedicineById, getBatchById, updateBatchDetails } = useInventory()
  const managePermission = canManageBatches(user)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const medicine = getMedicineById(medicineId)
  const batch = getBatchById(batchId)
  const enriched = batch ? enrichBatchRow(batch) : null
  const expired = batch ? isBatchExpired(batch) : false

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(batchEditSchema),
    values: batch
      ? {
          batchNumber: batch.batchNumber,
          manufacturer: batch.manufacturer ?? '',
          manufacturingDate: batch.manufacturingDate ? toDateInputValue(batch.manufacturingDate) : '',
          expiryDate: toDateInputValue(batch.expiryDate),
          purchasePrice: batch.purchasePrice,
          mrp: batch.mrp ?? batch.sellingPrice,
          sellingPrice: batch.sellingPrice,
          taxRate: batch.taxRate ?? '',
        }
      : undefined,
  })

  if (loadState.status === 'success' && (!medicine || !batch)) {
    return <Navigate to={routePaths.pharmacy.inventory} replace />
  }

  if (!medicine || !batch) return null

  const onSubmit = handleSubmit(async (values) => {
    if (!managePermission.ok) {
      toast.error(managePermission.reason)
      return
    }
    const result = await updateBatchDetails(
      batch.id,
      {
        batchNumber: values.batchNumber,
        manufacturer: values.manufacturer?.trim() || null,
        manufacturingDate: values.manufacturingDate,
        expiryDate: values.expiryDate,
        purchasePrice: Number(values.purchasePrice),
        mrp: Number(values.mrp),
        sellingPrice: Number(values.sellingPrice),
        taxRate: values.taxRate !== '' && values.taxRate != null ? Number(values.taxRate) : null,
      },
      user,
    )
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    navigate(routePaths.pharmacy.medicineDetails(medicine.id))
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit batch"
        description={`${medicine.name} · ${batch.batchNumber} · ${enriched?.presentationStatus ?? batch.status}`}
        actions={
          <Button variant="outline" to={routePaths.pharmacy.medicineDetails(medicine.id)}>
            Back to medicine
          </Button>
        }
      />
      <Card title="Batch metadata">
        {!managePermission.ok ? (
          <p className="mb-4 rounded-lg bg-surface-muted px-3 py-2 text-sm text-muted">{managePermission.reason}</p>
        ) : null}
        <form className="space-y-4" onSubmit={onSubmit}>
          <BatchFormFields register={register} errors={errors} mode="edit" />
          <dl className="grid gap-3 rounded-lg bg-canvas px-3 py-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted">Physical quantity</dt>
              <dd className="font-medium text-ink">{batch.physicalQuantity}</dd>
            </div>
            <div>
              <dt className="text-muted">Reserved</dt>
              <dd className="font-medium text-ink">{batch.reservedQuantity}</dd>
            </div>
            <div>
              <dt className="text-muted">Received quantity</dt>
              <dd className="font-medium text-ink">{batch.receivedQuantity ?? batch.physicalQuantity}</dd>
            </div>
          </dl>
          <p className="text-sm text-muted">
            Quantities are read-only here. Use stock adjustment (mock) until goods receiving and the movement ledger
            are available.
          </p>
          {expired ? (
            <p className="rounded-lg bg-neutral-soft px-3 py-2 text-sm text-muted">
              This batch is expired. You may correct metadata and pricing, but extending expiry to revive stock is
              blocked.
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button variant="outline" to={routePaths.pharmacy.medicineDetails(medicine.id)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={!managePermission.ok}>
              Save changes (mock)
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
