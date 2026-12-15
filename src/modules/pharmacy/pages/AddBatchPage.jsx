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
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { medicineToInventoryCatalogueItem } from '../../admin/utils/medicineCatalogueAdapter'
import { CatalogueSummaryCard } from '../components/catalogue/CatalogueSummaryCard'
import { PurchaseLineFormFields } from '../components/inventory/PurchaseLineFormFields'
import { PurchaseLineSummary } from '../components/inventory/PurchaseLineSummary'
import { useInventory } from '../context/InventoryProvider'
import { canManageBatches } from '../utils/batchPermissions'
import { manualPurchaseLineSchema } from '../utils/inventorySchemas'
import { GST_SUPPLY_TYPES } from '../utils/purchaseCalculations'

export function AddBatchPage() {
  const { medicineId } = useParams()
  const navigate = useNavigate()
  const user = useAuth()
  const { ensureLoaded, loadState, getMedicineById, addBatch } = useInventory()
  const { ensureLoaded: ensureCatalogueLoaded, getMedicineById: getCatalogueMedicine, categories } =
    useMedicineCatalogue()

  const managePermission = canManageBatches(user)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(manualPurchaseLineSchema),
    defaultValues: {
      invoiceNumber: '',
      invoiceDate: '',
      manufacturer: '',
      hsn: '',
      batchNumber: '',
      manufacturingDate: '',
      expiryDate: '',
      receivedDate: '',
      billedQuantity: '',
      freeQuantity: 0,
      purchaseRate: '',
      discountPercent: '',
      mrp: '',
      sellingPrice: '',
      gstPercent: '',
      gstSupplyType: GST_SUPPLY_TYPES.INTRA_STATE,
    },
  })

  useEffect(() => {
    ensureLoaded()
    ensureCatalogueLoaded()
  }, [ensureLoaded, ensureCatalogueLoaded])

  const medicine = getMedicineById(medicineId)
  const catalogueMedicine = medicine ? getCatalogueMedicine(medicine.catalogueId) : null
  const catalogueView = catalogueMedicine
    ? medicineToInventoryCatalogueItem(catalogueMedicine, categories)
    : null

  useEffect(() => {
    const manufacturer = catalogueView?.manufacturer ?? medicine?.manufacturer
    if (manufacturer) setValue('manufacturer', manufacturer)
  }, [catalogueView?.manufacturer, medicine?.manufacturer, setValue])

  if (loadState.status === 'success' && !medicine) {
    return <Navigate to={routePaths.pharmacy.inventory} replace />
  }

  if (!medicine) return null

  const onSubmit = handleSubmit(async (values) => {
    if (!managePermission.ok) {
      toast.error(managePermission.reason)
      return
    }
    const result = await addBatch(
      medicine.id,
      {
        ...values,
        manufacturerDefault: catalogueView?.manufacturer ?? null,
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
        title="Add batch"
        description="Register stock using the same purchase line fields as add medicine and invoice entry."
        actions={
          <Button variant="outline" to={routePaths.pharmacy.medicineDetails(medicine.id)}>
            Back to medicine
          </Button>
        }
      />

      {catalogueView ? (
        <CatalogueSummaryCard item={catalogueView} title="Medicine (read-only)" />
      ) : (
        <Card title="Medicine (read-only)">
          <p className="font-medium text-ink">
            {medicine.name} · {medicine.brand} · {medicine.strength} · {medicine.dosageForm}
          </p>
        </Card>
      )}

      <Card title="Purchase line">
        {!managePermission.ok ? (
          <p className="mb-4 rounded-lg bg-surface-muted px-3 py-2 text-sm text-muted">{managePermission.reason}</p>
        ) : null}
        <form className="space-y-6" onSubmit={onSubmit}>
          <PurchaseLineFormFields
            register={register}
            errors={errors}
            packSize={catalogueView?.packSize}
            manufacturerDefault={catalogueView?.manufacturer ?? medicine.manufacturer}
          />
          <PurchaseLineSummary watch={watch} />
          <p className="text-sm text-muted">
            Stock is posted to inventory immediately. Goods receiving from uploaded invoices will use the same line
            layout in a later release.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" to={routePaths.pharmacy.medicineDetails(medicine.id)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={!managePermission.ok}>
              Save batch
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
