import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Textarea } from '../../../components/ui/Textarea'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatCurrency } from '../../../utils/format'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { isCatalogueAddable, medicineToInventoryCatalogueItem } from '../../admin/utils/medicineCatalogueAdapter'
import { BatchFormFields } from '../components/inventory/BatchFormFields'
import { CatalogueSummaryCard } from '../components/catalogue/CatalogueSummaryCard'
import { useInventory } from '../context/InventoryProvider'
import { filterSelectableCatalogueMedicines, mapCatalogueMedicineRow } from '../utils/catalogueQueries'
import { findCatalogueDuplicate } from '../utils/inventoryQueries'
import {
  batchFieldsSchema,
  pharmacyInventorySettingsSchema,
} from '../utils/inventorySchemas'

const steps = ['Select medicine', 'Initial batch', 'Pharmacy settings', 'Review']

export function AddMedicinePage() {
  const user = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { ensureLoaded, medicines, inventoryCatalogueIds, addMedicineWithBatch } = useInventory()
  const { ensureLoaded: ensureCatalogueLoaded, medicines: catalogueMedicines, categories } = useMedicineCatalogue()
  const [step, setStep] = useState(0)
  const [catalogueQuery, setCatalogueQuery] = useState('')
  const [selectedCatalogue, setSelectedCatalogue] = useState(null)
  const [duplicateMedicine, setDuplicateMedicine] = useState(null)

  const batchForm = useForm({
    resolver: zodResolver(batchFieldsSchema),
    defaultValues: {
      batchNumber: '',
      manufacturer: '',
      manufacturingDate: '',
      expiryDate: '',
      receivedDate: '',
      receivedQuantity: '',
      purchasePrice: '',
      mrp: '',
      sellingPrice: '',
      taxRate: '',
    },
  })

  const settingsForm = useForm({
    resolver: zodResolver(pharmacyInventorySettingsSchema),
    defaultValues: {
      lowStockThreshold: 20,
      pharmacySku: '',
      notes: '',
      preferredSupplierId: '',
    },
  })

  useEffect(() => {
    ensureLoaded()
    ensureCatalogueLoaded()
  }, [ensureLoaded, ensureCatalogueLoaded])

  const preselectApplied = useRef(false)
  useEffect(() => {
    const catalogueId = searchParams.get('catalogueId')
    if (!catalogueId || preselectApplied.current || !catalogueMedicines.length) return
    const medicine = catalogueMedicines.find((row) => row.id === catalogueId)
    if (!medicine) return
    preselectApplied.current = true
    const item = medicineToInventoryCatalogueItem(medicine, categories)
    const duplicate = findCatalogueDuplicate(medicines, item.id)
    /* eslint-disable react-hooks/set-state-in-effect -- deep-link preselect from catalogue browse */
    if (duplicate) {
      setDuplicateMedicine(duplicate)
      setSelectedCatalogue(item)
      return
    }
    if (!isCatalogueAddable(medicine)) {
      setSelectedCatalogue(item)
      toast.error('This catalogue medicine cannot be added', {
        description: 'It is inactive or not available for pharmacy selection.',
      })
      return
    }
    setDuplicateMedicine(null)
    setSelectedCatalogue(item)
    setStep(1)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [searchParams, catalogueMedicines, medicines, categories])

  const catalogueResults = useMemo(
    () =>
      filterSelectableCatalogueMedicines(catalogueMedicines, catalogueQuery, inventoryCatalogueIds, categories).map(
        (medicine) => mapCatalogueMedicineRow(medicine, categories),
      ),
    [catalogueMedicines, catalogueQuery, inventoryCatalogueIds, categories],
  )

  const selectCatalogueItem = (item, rawMedicine) => {
    if (!isCatalogueAddable(rawMedicine)) {
      toast.error('Inactive catalogue medicine', { description: 'Choose an active medicine from the catalogue.' })
      return
    }
    const duplicate = findCatalogueDuplicate(medicines, item.id)
    if (duplicate) {
      setDuplicateMedicine(duplicate)
      setSelectedCatalogue(item)
      return
    }
    setDuplicateMedicine(null)
    setSelectedCatalogue(item)
    setStep(1)
  }

  const submitFlow = async () => {
    if (!selectedCatalogue) return
    const batchValues = batchForm.getValues()
    const settingsValues = settingsForm.getValues()
    const result = await addMedicineWithBatch(
      {
        medicine: {
          catalogueId: selectedCatalogue.id,
          name: selectedCatalogue.name,
          brand: selectedCatalogue.brand,
          composition: selectedCatalogue.composition,
          strength: selectedCatalogue.strength,
          dosageForm: selectedCatalogue.dosageFormLabel ?? selectedCatalogue.dosageForm,
          prescriptionCategory: selectedCatalogue.prescriptionCategory,
        },
        batch: {
          ...batchValues,
          manufacturerDefault: selectedCatalogue.manufacturer ?? null,
        },
        lowStockThreshold: Number(settingsValues.lowStockThreshold),
        pharmacySku: settingsValues.pharmacySku,
        notes: settingsValues.notes,
        preferredSupplierId: settingsValues.preferredSupplierId,
      },
      user,
    )
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    if (result.ok) navigate(routePaths.pharmacy.medicineDetails(result.medicineId))
  }

  const rawMedicineById = useMemo(() => {
    return Object.fromEntries(catalogueMedicines.map((row) => [row.id, row]))
  }, [catalogueMedicines])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add medicine"
        description="Select from the central catalogue and add an initial batch."
        actions={<Button variant="outline" to={routePaths.pharmacy.inventory}>Back to inventory</Button>}
      />

      <Card title={steps[step]} description={`Step ${step + 1} of ${steps.length}`}>
        {step === 0 ? (
          <div className="space-y-4">
            <SearchInput
              label="Search catalogue"
              placeholder="Medicine name, brand, generic name, composition, manufacturer"
              value={catalogueQuery}
              onChange={(event) => setCatalogueQuery(event.target.value)}
            />
            {duplicateMedicine ? (
              <div className="rounded-lg border border-pending bg-pending-soft px-4 py-3 text-sm text-ink">
                {selectedCatalogue?.name} is already in this pharmacy inventory.{' '}
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-1 inline-flex h-auto px-1 py-0"
                  to={routePaths.pharmacy.medicineDetails(duplicateMedicine.id)}
                >
                  Open medicine details
                </Button>{' '}
                to add another batch.
              </div>
            ) : null}
            {selectedCatalogue && duplicateMedicine ? (
              <CatalogueSummaryCard item={selectedCatalogue} title="Selected catalogue medicine" />
            ) : null}
            <ul className="divide-y divide-line rounded-lg border border-line">
              {catalogueResults.map((item) => (
                <li key={item.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-ink">{item.name}</p>
                    <p className="text-sm text-muted">
                      {item.brand} · {item.strength} · {item.dosageFormLabel ?? item.dosageForm}
                    </p>
                    <p className="text-sm text-muted">{item.composition}</p>
                    {item.therapeuticCategoryName ? (
                      <p className="text-xs text-muted">{item.therapeuticCategoryName}</p>
                    ) : null}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => selectCatalogueItem(item, rawMedicineById[item.id])}
                    aria-label={`Select ${item.name}`}
                  >
                    Select
                  </Button>
                </li>
              ))}
            </ul>
            {!catalogueResults.length ? (
              <p className="text-sm text-muted">No active catalogue medicines match your search.</p>
            ) : null}
          </div>
        ) : null}

        {step >= 1 && selectedCatalogue ? (
          <div className="mb-4">
            <CatalogueSummaryCard item={selectedCatalogue} />
          </div>
        ) : null}

        {step === 1 ? (
          <form className="space-y-4" onSubmit={batchForm.handleSubmit(() => setStep(2))}>
            <BatchFormFields register={batchForm.register} errors={batchForm.formState.errors} mode="create" />
            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        ) : null}

        {step === 2 ? (
          <form className="space-y-4" onSubmit={settingsForm.handleSubmit(() => setStep(3))}>
            <Input
              label="Pharmacy SKU (optional)"
              hint="Internal code for this pharmacy. Supplier selection will be available in a later release."
              error={settingsForm.formState.errors.pharmacySku?.message}
              {...settingsForm.register('pharmacySku')}
            />
            <Input
              label="Low-stock threshold"
              type="number"
              min="1"
              step="1"
              hint="Medicine-level alert when available stock falls to this level."
              error={settingsForm.formState.errors.lowStockThreshold?.message}
              {...settingsForm.register('lowStockThreshold')}
            />
            <Input
              label="Preferred supplier (optional)"
              disabled
              hint="Supplier directory arrives in IM-6. Leave blank for now."
              {...settingsForm.register('preferredSupplierId')}
            />
            <Textarea
              label="Pharmacy notes (optional)"
              rows={3}
              error={settingsForm.formState.errors.notes?.message}
              {...settingsForm.register('notes')}
            />
            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        ) : null}

        {step === 3 && selectedCatalogue ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-canvas px-4 py-3 text-sm">
              <p className="font-medium text-ink">{selectedCatalogue.name}</p>
              <p className="text-muted">
                {selectedCatalogue.brand} · Batch {batchForm.getValues('batchNumber')}
              </p>
              <p className="text-muted">
                Qty {batchForm.getValues('receivedQuantity')} · Purchase{' '}
                {formatCurrency(Number(batchForm.getValues('purchasePrice')))} · MRP{' '}
                {formatCurrency(Number(batchForm.getValues('mrp')))} · Selling{' '}
                {formatCurrency(Number(batchForm.getValues('sellingPrice')))}
              </p>
              <p className="text-muted">
                Low-stock threshold {settingsForm.getValues('lowStockThreshold')}
                {settingsForm.getValues('pharmacySku')
                  ? ` · SKU ${settingsForm.getValues('pharmacySku')}`
                  : ''}
              </p>
            </div>
            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button type="button" onClick={submitFlow}>
                Complete
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  )
}
