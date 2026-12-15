import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef, useState } from 'react'
<<<<<<< HEAD
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
=======
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
>>>>>>> origin/feature/frontend-integration
import { toast } from 'sonner'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Textarea } from '../../../components/ui/Textarea'
<<<<<<< HEAD
=======
import { DOSAGE_FORM, DOSAGE_FORM_LABELS, PRESCRIPTION_TYPE_LABELS } from '../../../constants/medicines'
>>>>>>> origin/feature/frontend-integration
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatCurrency } from '../../../utils/format'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { isCatalogueAddable, medicineToInventoryCatalogueItem } from '../../admin/utils/medicineCatalogueAdapter'
<<<<<<< HEAD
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
=======
import { PreferredSupplierSelect } from '../components/suppliers/PreferredSupplierSelect'
import { CatalogueSummaryCard } from '../components/catalogue/CatalogueSummaryCard'
import { PharmacyLocalMedicineForm } from '../components/inventory/PharmacyLocalMedicineForm'
import { PurchaseLineFormFields } from '../components/inventory/PurchaseLineFormFields'
import { PurchaseLineSummary } from '../components/inventory/PurchaseLineSummary'
import { useInventory } from '../context/InventoryProvider'
import { filterSelectableCatalogueMedicines, mapCatalogueMedicineRow } from '../utils/catalogueQueries'
import { findCatalogueDuplicate, findLocalMedicineDuplicate } from '../utils/inventoryQueries'
import {
  manualPurchaseLineSchema,
  pharmacyInventorySettingsSchema,
  pharmacyLocalMedicineSchema,
} from '../utils/inventorySchemas'
import { computePurchaseLineAmounts, GST_SUPPLY_TYPES } from '../utils/purchaseCalculations'

const steps = ['Select medicine', 'Purchase line', 'Pharmacy settings', 'Review']

function buildInventoryNotes(settingsNotes, lineValues) {
  const parts = []
  if (settingsNotes?.trim()) parts.push(settingsNotes.trim())
  if (lineValues.invoiceNumber?.trim()) {
    const dateSuffix = lineValues.invoiceDate ? ` · ${lineValues.invoiceDate}` : ''
    parts.push(`Manual purchase ref: ${lineValues.invoiceNumber.trim()}${dateSuffix}`)
  }
  return parts.join('\n') || null
}

function localFormToSummary(values) {
  const packSizeLabel = `${values.packQuantity} ${values.packUnit}`
  return {
    isPharmacyLocal: true,
    id: null,
    catalogueId: null,
    name: values.medicineName,
    medicineName: values.medicineName,
    brand: values.brandName || '—',
    brandName: values.brandName,
    genericName: values.genericName,
    composition: values.composition?.trim() || values.genericName || '—',
    strength: values.strength || '—',
    dosageForm: values.dosageForm,
    dosageFormLabel: DOSAGE_FORM_LABELS[values.dosageForm] ?? values.dosageForm,
    manufacturer: values.manufacturer,
    packSize: packSizeLabel,
    packSizeLabel,
    prescriptionCategory: PRESCRIPTION_TYPE_LABELS[values.prescriptionType] ?? values.prescriptionType,
    prescriptionType: values.prescriptionType,
  }
}
>>>>>>> origin/feature/frontend-integration

export function AddMedicinePage() {
  const user = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { ensureLoaded, medicines, inventoryCatalogueIds, addMedicineWithBatch } = useInventory()
  const { ensureLoaded: ensureCatalogueLoaded, medicines: catalogueMedicines, categories } = useMedicineCatalogue()
  const [step, setStep] = useState(0)
<<<<<<< HEAD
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
=======
  const [selectionMode, setSelectionMode] = useState('catalogue')
  const [catalogueQuery, setCatalogueQuery] = useState('')
  const [selectedMedicine, setSelectedMedicine] = useState(null)
  const [duplicateMedicine, setDuplicateMedicine] = useState(null)
  const [customLocalValues, setCustomLocalValues] = useState(null)

  const lineForm = useForm({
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

  const customMedicineForm = useForm({
    resolver: zodResolver(pharmacyLocalMedicineSchema),
    defaultValues: {
      medicineName: '',
      brandName: '',
      genericName: '',
      composition: '',
      strength: '',
      manufacturer: '',
      dosageForm: DOSAGE_FORM.TABLET,
      packQuantity: '',
      packUnit: 'TABLETS',
      prescriptionType: 'OTC',
>>>>>>> origin/feature/frontend-integration
    },
  })

  const settingsForm = useForm({
    resolver: zodResolver(pharmacyInventorySettingsSchema),
    defaultValues: {
<<<<<<< HEAD
      lowStockThreshold: 20,
=======
      lowStockThreshold: 10,
>>>>>>> origin/feature/frontend-integration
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
<<<<<<< HEAD
    if (duplicate) {
      setDuplicateMedicine(duplicate)
      setSelectedCatalogue(item)
      return
    }
    if (!isCatalogueAddable(medicine)) {
      setSelectedCatalogue(item)
=======
    setSelectionMode('catalogue')
    if (duplicate) {
      setDuplicateMedicine(duplicate)
      setSelectedMedicine(item)
      return
    }
    if (!isCatalogueAddable(medicine)) {
      setSelectedMedicine(item)
>>>>>>> origin/feature/frontend-integration
      toast.error('This catalogue medicine cannot be added', {
        description: 'It is inactive or not available for pharmacy selection.',
      })
      return
    }
    setDuplicateMedicine(null)
<<<<<<< HEAD
    setSelectedCatalogue(item)
    setStep(1)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [searchParams, catalogueMedicines, medicines, categories])
=======
    setSelectedMedicine(item)
    setStep(1)
    lineForm.setValue('manufacturer', item.manufacturer ?? '')
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [searchParams, catalogueMedicines, medicines, categories, lineForm])
>>>>>>> origin/feature/frontend-integration

  const catalogueResults = useMemo(
    () =>
      filterSelectableCatalogueMedicines(catalogueMedicines, catalogueQuery, inventoryCatalogueIds, categories).map(
        (medicine) => mapCatalogueMedicineRow(medicine, categories),
      ),
    [catalogueMedicines, catalogueQuery, inventoryCatalogueIds, categories],
  )

<<<<<<< HEAD
=======
  const resetSelection = () => {
    setSelectedMedicine(null)
    setDuplicateMedicine(null)
    setCustomLocalValues(null)
  }

>>>>>>> origin/feature/frontend-integration
  const selectCatalogueItem = (item, rawMedicine) => {
    if (!isCatalogueAddable(rawMedicine)) {
      toast.error('Inactive catalogue medicine', { description: 'Choose an active medicine from the catalogue.' })
      return
    }
    const duplicate = findCatalogueDuplicate(medicines, item.id)
    if (duplicate) {
      setDuplicateMedicine(duplicate)
<<<<<<< HEAD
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
=======
      setSelectedMedicine(item)
      return
    }
    setDuplicateMedicine(null)
    setSelectedMedicine(item)
    setCustomLocalValues(null)
    lineForm.setValue('manufacturer', item.manufacturer ?? '')
    setStep(1)
  }

  const continueCustomMedicine = customMedicineForm.handleSubmit((values) => {
    const duplicate = findLocalMedicineDuplicate(medicines, values)
    const summary = localFormToSummary(values)
    if (duplicate) {
      setDuplicateMedicine(duplicate)
      setSelectedMedicine(summary)
      return
    }
    setDuplicateMedicine(null)
    setSelectedMedicine(summary)
    setCustomLocalValues(values)
    lineForm.setValue('manufacturer', values.manufacturer ?? '')
    setStep(1)
  })

  const submitFlow = async () => {
    if (!selectedMedicine) return
    const lineValues = lineForm.getValues()
    const settingsValues = settingsForm.getValues()
    const notes = buildInventoryNotes(settingsValues.notes, lineValues)

    const result = await addMedicineWithBatch(
      {
        medicine: {
          catalogueId: selectedMedicine.id,
          name: selectedMedicine.name,
          brand: selectedMedicine.brand,
          composition: selectedMedicine.composition,
          strength: selectedMedicine.strength,
          dosageForm: selectedMedicine.dosageFormLabel ?? selectedMedicine.dosageForm,
          prescriptionCategory: selectedMedicine.prescriptionCategory,
        },
        localMedicine: customLocalValues,
        batch: {
          ...lineValues,
          manufacturerDefault: selectedMedicine.manufacturer ?? null,
        },
        lowStockThreshold: Number(settingsValues.lowStockThreshold),
        pharmacySku: settingsValues.pharmacySku,
        notes,
>>>>>>> origin/feature/frontend-integration
        preferredSupplierId: settingsValues.preferredSupplierId,
      },
      user,
    )
    if (!result.ok) {
      toast.error(result.error)
      return
    }
<<<<<<< HEAD
    if (result.ok) navigate(routePaths.pharmacy.medicineDetails(result.medicineId))
=======
    navigate(routePaths.pharmacy.medicineDetails(result.medicineId))
>>>>>>> origin/feature/frontend-integration
  }

  const rawMedicineById = useMemo(() => {
    return Object.fromEntries(catalogueMedicines.map((row) => [row.id, row]))
  }, [catalogueMedicines])

<<<<<<< HEAD
=======
  const lineWatch = lineForm.watch()
  const reviewAmounts = useMemo(
    () =>
      computePurchaseLineAmounts({
        billedQuantity: lineWatch.billedQuantity,
        freeQuantity: lineWatch.freeQuantity,
        purchaseRate: lineWatch.purchaseRate,
        discountPercent: lineWatch.discountPercent,
        gstPercent: lineWatch.gstPercent,
        gstSupplyType: lineWatch.gstSupplyType,
      }),
    [lineWatch],
  )

  const summaryTitle = selectedMedicine?.isPharmacyLocal ? 'Pharmacy-only medicine' : 'Catalogue details'
  const summarySubtitle = selectedMedicine?.isPharmacyLocal
    ? 'Not listed in the central catalogue — stored for your pharmacy inventory only.'
    : undefined

>>>>>>> origin/feature/frontend-integration
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add medicine"
<<<<<<< HEAD
        description="Select from the central catalogue and add an initial batch."
=======
        description="Pick from the catalogue or enter a medicine that is not listed, then add purchase line details."
>>>>>>> origin/feature/frontend-integration
        actions={<Button variant="outline" to={routePaths.pharmacy.inventory}>Back to inventory</Button>}
      />

      <Card title={steps[step]} description={`Step ${step + 1} of ${steps.length}`}>
        {step === 0 ? (
          <div className="space-y-4">
<<<<<<< HEAD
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
=======
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={selectionMode === 'catalogue' ? 'primary' : 'outline'}
                onClick={() => {
                  setSelectionMode('catalogue')
                  resetSelection()
                }}
              >
                From catalogue
              </Button>
              <Button
                type="button"
                size="sm"
                variant={selectionMode === 'custom' ? 'primary' : 'outline'}
                onClick={() => {
                  setSelectionMode('custom')
                  resetSelection()
                }}
              >
                Not in catalogue
              </Button>
            </div>

            {selectionMode === 'catalogue' ? (
              <>
                <SearchInput
                  label="Search catalogue"
                  placeholder="Medicine name, brand, generic name, composition, manufacturer"
                  value={catalogueQuery}
                  onChange={(event) => setCatalogueQuery(event.target.value)}
                />
                {duplicateMedicine ? (
                  <div className="rounded-lg border border-pending bg-pending-soft px-4 py-3 text-sm text-ink">
                    {selectedMedicine?.name} is already in this pharmacy inventory.{' '}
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
                {selectedMedicine && duplicateMedicine ? (
                  <CatalogueSummaryCard item={selectedMedicine} title="Selected medicine" />
                ) : null}
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {catalogueResults.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium text-ink">{item.name}</p>
                        <p className="text-sm text-muted">
                          {item.brand} · {item.strength} · {item.dosageFormLabel ?? item.dosageForm}
                        </p>
                        <p className="text-sm text-muted">{item.composition}</p>
                      </div>
                      <Button size="sm" onClick={() => selectCatalogueItem(item, rawMedicineById[item.id])}>
                        Select
                      </Button>
                    </li>
                  ))}
                </ul>
                {!catalogueResults.length ? (
                  <p className="text-sm text-muted">
                    No active catalogue medicines match your search.{' '}
                    <button
                      type="button"
                      className="text-info underline"
                      onClick={() => setSelectionMode('custom')}
                    >
                      Add it as a pharmacy-only medicine
                    </button>{' '}
                    or{' '}
                    <Link className="text-info underline" to={routePaths.pharmacy.medicineSuggestionsNew}>
                      submit a catalogue suggestion
                    </Link>
                    .
                  </p>
                ) : null}
              </>
            ) : (
              <form className="space-y-4" onSubmit={continueCustomMedicine}>
                <PharmacyLocalMedicineForm
                  register={customMedicineForm.register}
                  errors={customMedicineForm.formState.errors}
                />
                {duplicateMedicine ? (
                  <div className="rounded-lg border border-pending bg-pending-soft px-4 py-3 text-sm text-ink">
                    A matching medicine is already in your inventory.{' '}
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
                <div className="flex justify-end">
                  <Button type="submit">Continue to purchase line</Button>
                </div>
              </form>
            )}
          </div>
        ) : null}

        {step >= 1 && selectedMedicine ? (
          <div className="mb-4">
            <CatalogueSummaryCard item={selectedMedicine} title={summaryTitle} subtitle={summarySubtitle} />
>>>>>>> origin/feature/frontend-integration
          </div>
        ) : null}

        {step === 1 ? (
<<<<<<< HEAD
          <form className="space-y-4" onSubmit={batchForm.handleSubmit(() => setStep(2))}>
            <BatchFormFields register={batchForm.register} errors={batchForm.formState.errors} mode="create" />
=======
          <form className="space-y-6" onSubmit={lineForm.handleSubmit(() => setStep(2))}>
            <PurchaseLineFormFields
              register={lineForm.register}
              errors={lineForm.formState.errors}
              packSize={selectedMedicine?.packSizeLabel ?? selectedMedicine?.packSize}
              manufacturerDefault={selectedMedicine?.manufacturer}
            />
            <PurchaseLineSummary watch={lineForm.watch} />
>>>>>>> origin/feature/frontend-integration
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
<<<<<<< HEAD
            <Input
              label="Pharmacy SKU (optional)"
              hint="Internal code for this pharmacy. Supplier selection will be available in a later release."
=======
            <Controller
              name="preferredSupplierId"
              control={settingsForm.control}
              render={({ field }) => (
                <PreferredSupplierSelect
                  value={field.value}
                  onChange={field.onChange}
                  error={settingsForm.formState.errors.preferredSupplierId?.message}
                />
              )}
            />
            <Input
              label="Pharmacy SKU (optional)"
>>>>>>> origin/feature/frontend-integration
              error={settingsForm.formState.errors.pharmacySku?.message}
              {...settingsForm.register('pharmacySku')}
            />
            <Input
              label="Low-stock threshold"
              type="number"
<<<<<<< HEAD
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
=======
              min="0"
              step="1"
              error={settingsForm.formState.errors.lowStockThreshold?.message}
              {...settingsForm.register('lowStockThreshold')}
            />
            <Textarea
              label="Pharmacy notes (optional)"
              rows={3}
              hint="Internal notes only. Invoice reference from the previous step is appended automatically."
>>>>>>> origin/feature/frontend-integration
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

<<<<<<< HEAD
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
=======
        {step === 3 && selectedMedicine ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-canvas px-4 py-3 text-sm">
              <p className="font-medium text-ink">{selectedMedicine.name}</p>
              {selectedMedicine.isPharmacyLocal ? (
                <p className="text-muted">Pharmacy-only medicine (not in central catalogue)</p>
              ) : null}
              <p className="text-muted">
                Batch {lineForm.getValues('batchNumber')} · Stock {reviewAmounts.physicalQuantity} (billed{' '}
                {reviewAmounts.billedQuantity} + free {reviewAmounts.freeQuantity})
              </p>
              <p className="text-muted">
                Rate {formatCurrency(Number(lineForm.getValues('purchaseRate')))} · Taxable{' '}
                {formatCurrency(reviewAmounts.taxableAmount)} · Line total{' '}
                {formatCurrency(reviewAmounts.lineTotal)}
              </p>
              <p className="text-muted">
                MRP {formatCurrency(Number(lineForm.getValues('mrp')))} · Selling{' '}
                {formatCurrency(Number(lineForm.getValues('sellingPrice')))}
              </p>
              {settingsForm.getValues('pharmacySku') ? (
                <p className="text-muted">SKU {settingsForm.getValues('pharmacySku')}</p>
              ) : null}
>>>>>>> origin/feature/frontend-integration
            </div>
            <div className="flex justify-between gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button type="button" onClick={submitFlow}>
<<<<<<< HEAD
                Complete
=======
                Add to inventory
>>>>>>> origin/feature/frontend-integration
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  )
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/feature/frontend-integration
