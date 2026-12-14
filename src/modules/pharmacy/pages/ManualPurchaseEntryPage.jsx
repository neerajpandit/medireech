import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { Modal } from '../../../components/ui/Modal'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Textarea } from '../../../components/ui/Textarea'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { PurchaseSupplierSelect } from '../components/suppliers/PurchaseSupplierSelect'
import { PurchaseInvoiceSummary } from '../components/inventory/PurchaseInvoiceSummary'
import { PurchaseMedicineSearchCell } from '../components/inventory/PurchaseMedicineSearchCell'
import { PurchaseTableInput } from '../components/inventory/PurchaseTableInput'
import { useInventory } from '../context/InventoryProvider'
import { findCatalogueDuplicate, findLocalMedicineDuplicate } from '../utils/inventoryQueries'
import { computePurchaseInvoiceTotals, computePurchaseLineAmounts } from '../utils/purchaseCalculations'
import { buildSupplierPurchaseLinePayload } from '../utils/supplierPurchaseMappers'
import { defaultPurchaseLine, emptyPurchaseFormValues, purchaseEntrySchema } from '../utils/purchaseEntrySchemas'

const TABLE_COL = {
  medicine: 'min-w-[15rem] w-[16rem]',
  batch: 'min-w-[7rem] w-[7rem]',
  expiry: 'min-w-[10.5rem] w-[10.5rem]',
  money: 'min-w-[7.75rem] w-[7.75rem]',
  qty: 'min-w-[5.75rem] w-[5.75rem]',
  pct: 'min-w-[5.75rem] w-[5.75rem]',
  hsn: 'min-w-[6.5rem] w-[6.5rem]',
  total: 'min-w-[7.5rem] w-[7.5rem] whitespace-nowrap',
  action: 'w-12',
}

function buildPurchaseNotes(header, remarksExtra) {
  const parts = []
  if (header.placedOrderId?.trim()) parts.push(`Order ref: ${header.placedOrderId.trim()}`)
  if (header.invoiceNumber?.trim()) {
    const dateSuffix = header.invoiceDate ? ` · ${header.invoiceDate}` : ''
    parts.push(`Purchase invoice: ${header.invoiceNumber.trim()}${dateSuffix}`)
  }
  if (remarksExtra?.trim()) parts.push(remarksExtra.trim())
  return parts.join('\n') || null
}

export function ManualPurchaseEntryPage() {
  const user = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [importNote, setImportNote] = useState(() => {
    const fileName = location.state?.extractionMeta?.fileName
    if (fileName) return `Imported from “${fileName}”. Review every line before saving stock.`
    return location.state?.extractedPurchase ? 'Imported from invoice. Review every line before saving stock.' : ''
  })
  const { ensureLoaded, medicines, addMedicineWithBatch, addBatch } = useInventory()
  const { ensureLoaded: ensureCatalogueLoaded, medicines: catalogueMedicines, categories } = useMedicineCatalogue()
  const [saving, setSaving] = useState(false)
  const [selectedLineIndex, setSelectedLineIndex] = useState(0)
  const [labelPreviewOpen, setLabelPreviewOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [displayFlags, setDisplayFlags] = useState({ cash: false, barcode: false, cd: false, hsn: true, tcs: false })

  const form = useForm({
    resolver: zodResolver(purchaseEntrySchema),
    defaultValues: emptyPurchaseFormValues(),
  })

  const { fields, append, remove, update, replace } = useFieldArray({ control: form.control, name: 'lines' })

  const clearAllEntries = () => {
    const empty = emptyPurchaseFormValues()
    replace(empty.lines)
    form.reset(empty, { keepDefaultValues: false })
    setImportNote('')
  }
  const watchedLines = useWatch({ control: form.control, name: 'lines' }) ?? []
  const watchedHeader = useWatch({ control: form.control, name: 'header' }) ?? emptyPurchaseFormValues().header

  useEffect(() => {
    ensureLoaded()
    ensureCatalogueLoaded()
  }, [ensureLoaded, ensureCatalogueLoaded])

  useEffect(() => {
    const imported = location.state?.extractedPurchase
    if (!imported) return
    form.reset(imported)
    navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: {} })
  }, [location.state, location.state?.extractedPurchase, location.pathname, location.search, form, navigate])

  useEffect(() => {
    const catalogueId = searchParams.get('catalogueId')
    if (location.state?.extractedPurchase) return
    if (!catalogueId || !catalogueMedicines.length) return
    const row = catalogueMedicines.find((item) => item.id === catalogueId)
    if (!row) return
    update(0, {
      ...defaultPurchaseLine(),
      medicineMode: 'catalogue',
      catalogueId: row.id,
      medicineName: row.medicineName ?? row.name,
      brandName: row.brandName ?? '',
      genericName: row.genericName ?? '',
      composition: row.composition ?? '',
      strength: row.strength ?? '',
      manufacturer: row.manufacturer ?? '',
      dosageForm: row.dosageForm ?? defaultPurchaseLine().dosageForm,
    })
  }, [searchParams, catalogueMedicines, update, location.state?.extractedPurchase])

  const invoiceTotals = computePurchaseInvoiceTotals(
    watchedLines.map((line) => ({
      ...line,
      gstSupplyType: watchedHeader?.gstSupplyType,
    })),
    watchedHeader,
  )

  const applyCatalogueToLine = (index, row) => {
    const current = form.getValues(`lines.${index}`)
    update(index, {
      ...current,
      medicineMode: 'catalogue',
      catalogueId: row.id,
      medicineName: row.name,
      brandName: row.brand ?? '',
      genericName: row.genericName ?? '',
      composition: row.composition ?? '',
      strength: row.strength ?? '',
      manufacturer: row.manufacturer ?? '',
      dosageForm: row.dosageForm ?? current.dosageForm,
    })
  }

  const savePurchase = form.handleSubmit(
    async (values) => {
    setSaving(true)
    const submittedTotals = computePurchaseInvoiceTotals(
      values.lines.map((line) => ({
        ...line,
        gstSupplyType: values.header.gstSupplyType,
      })),
      values.header,
    )
    const baseNotes = buildPurchaseNotes(values.header, values.header.remarks)
    let saved = 0
    const errors = []
    const receiptLines = []

    try {
      for (const line of values.lines) {
        const lineAmounts = computePurchaseLineAmounts({
          billedQuantity: line.billedQuantity,
          freeQuantity: line.freeQuantity,
          purchaseRate: line.purchaseRate,
          discountPercent: line.discountPercent,
          gstPercent: line.gstPercent,
          gstSupplyType: values.header.gstSupplyType,
        })
        if (lineAmounts.billedQuantity <= 0 && lineAmounts.freeQuantity <= 0) continue
        const settings = {
          preferredSupplierId: values.header.supplierId,
          notes: baseNotes,
          lowStockThreshold: 10,
        }

        let result
        if (line.catalogueId) {
          const duplicate = findCatalogueDuplicate(medicines, line.catalogueId)
          if (duplicate) {
            result = await addBatch(
              duplicate.id,
              { ...line, manufacturerDefault: line.manufacturer },
              user,
            )
          } else {
            result = await addMedicineWithBatch(
              {
                medicine: {
                  catalogueId: line.catalogueId,
                  name: line.medicineName,
                  brand: line.brandName,
                  composition: line.composition || line.genericName,
                  strength: line.strength,
                },
                batch: { ...line, manufacturerDefault: line.manufacturer },
                ...settings,
              },
              user,
            )
          }
        } else {
          const duplicate = findLocalMedicineDuplicate(medicines, {
            medicineName: line.medicineName,
            strength: line.strength,
            dosageForm: line.dosageForm,
          })
          if (duplicate) {
            result = await addBatch(duplicate.id, { ...line, manufacturerDefault: line.manufacturer }, user)
          } else {
            result = await addMedicineWithBatch(
              {
                medicine: { name: line.medicineName },
                localMedicine: {
                  medicineName: line.medicineName,
                  brandName: line.brandName,
                  genericName: line.genericName,
                  composition: line.composition,
                  strength: line.strength,
                  manufacturer: line.manufacturer,
                  dosageForm: line.dosageForm,
                  packQuantity: line.packQuantity,
                  packUnit: line.packUnit,
                  prescriptionType: line.prescriptionType,
                },
                batch: { ...line, manufacturerDefault: line.manufacturer },
                ...settings,
              },
              user,
            )
          }
        }

        if (result.ok) {
          saved += 1
          if (result.inventoryId && result.batchId) {
            receiptLines.push(
              buildSupplierPurchaseLinePayload(line, lineAmounts, result, line.catalogueId || undefined),
            )
          }
        } else errors.push(`${line.medicineName}: ${result.error}`)
      }

      if (!errors.length && receiptLines.length) {
        await pharmacyApi.recordSupplierPurchase({
          supplierId: values.header.supplierId,
          invoiceNumber: values.header.invoiceNumber || undefined,
          invoiceDate: values.header.invoiceDate || undefined,
          placedOrderId: values.header.placedOrderId || undefined,
          gstSupplyType: values.header.gstSupplyType,
          notes: baseNotes,
          totals: {
            subtotal: submittedTotals.grossPurchase,
            itemDiscounts: submittedTotals.itemDiscounts,
            extraDiscount: submittedTotals.extraDiscount,
            cashDiscount: submittedTotals.cashDiscount,
            taxableValue: submittedTotals.taxableValue,
            gstTotal: submittedTotals.gstTotal,
            netPayable: submittedTotals.finalAmount,
          },
          lines: receiptLines,
        })
      }
    } catch (error) {
      if (saved > 0 && receiptLines.length) {
        toast.error('Stock saved but supplier purchase history failed', {
          description: error.message ?? 'Retry from supplier purchase history if needed.',
        })
        navigate(routePaths.pharmacy.inventory)
        return
      }
      throw error
    } finally {
      setSaving(false)
    }

    if (errors.length) {
      toast.error('Some lines could not be saved', { description: errors.slice(0, 3).join(' · ') })
      return
    }

    toast.success('Purchase saved', {
      description: values.header.supplierId
        ? `${saved} line(s) in inventory · supplier receipt recorded.`
        : `${saved} line(s) in inventory · receipt recorded as unassigned supplier.`,
    })
    navigate(routePaths.pharmacy.inventory)
  },
    () => {
      toast.error('Could not save purchase', {
        description: 'Select a supplier and check each line has medicine, batch, expiry, quantities, and pricing.',
      })
    },
  )


  useEffect(() => {
    const onKeyDown = (event) => {
      const pressedKey = event.key || event.code
      const key = pressedKey.toLowerCase()
      const command = event.ctrlKey || event.metaKey

      if (command && key === 'a') {
        event.preventDefault()
        append(defaultPurchaseLine())
        setSelectedLineIndex(fields.length)
        window.requestAnimationFrame(() => {
          const inputs = document.querySelectorAll('input[placeholder="Search medicine name"]')
          inputs[inputs.length - 1]?.focus()
        })
        return
      }

      if (command && key === 'd') {
        event.preventDefault()
        if (fields.length <= 1) {
          toast.info('At least one medicine row is required')
          return
        }
        const index = Math.min(selectedLineIndex, fields.length - 1)
        const lineName = form.getValues(`lines.${index}.medicineName`) || `Row ${index + 1}`
        if (window.confirm(`Remove ${lineName} from this purchase bill?`)) {
          remove(index)
          setSelectedLineIndex(Math.max(0, index - 1))
        }
        return
      }

      if (command && key === 's') {
        event.preventDefault()
        if (!saving) savePurchase()
        return
      }

      if (event.altKey && key === 't') {
        event.preventDefault()
        navigate(routePaths.pharmacy.inventoryMovements)
        return
      }

      if (command && key === 'i') {
        event.preventDefault()
        setDetailsOpen(true)
        return
      }

      if (pressedKey === 'F10') {
        event.preventDefault()
        event.stopPropagation()
        setLabelPreviewOpen(true)
        return
      }

      if (pressedKey === 'F12') {
        event.preventDefault()
        event.stopPropagation()
        navigate(routePaths.pharmacy.inventoryAddUpload)
      }
    }

    // Capture before browser-level function-key defaults can take over.
    window.addEventListener('keydown', onKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true })
  }, [append, fields.length, form, navigate, remove, savePurchase, saving, selectedLineIndex])


  return (
    <div className="min-w-0 max-w-full space-y-6 overflow-x-clip pb-24">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-info/30 bg-info-soft px-3 py-2.5 text-xs text-ink">
        <span className="font-semibold">Quick keys</span>
        {[
          ['Ctrl + A', 'Add row'],
          ['Ctrl + D', 'Remove row'],
          ['Ctrl + S', 'Save bill'],
          ['F10', 'Label'],
          ['F12', 'Upload bill'],
          ['Alt + T', 'Transactions'],
          ['Ctrl + I', 'Row details'],
        ].map(([key, label]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-semibold">{key}</kbd>
            <span>{label}</span>
          </span>
        ))}
      </div>

      {importNote ? (
        <p className="rounded-lg border border-info/40 bg-info-soft px-4 py-3 text-sm text-ink">{importNote}</p>
      ) : null}

      <PageHeader
        title="Add purchased medicines"
        description="Enter supplier invoice details and add each medicine line. Stock is posted when you save."
        actions={
          <Button variant="outline" to={routePaths.pharmacy.inventoryAdd}>
            Back
          </Button>
        }
      />

      <Card title="Purchase Invoice Details" description="Supplier and invoice-level discounts apply to this entry.">
        <MotionForm className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
          <Controller
            name="header.supplierId"
            control={form.control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <PurchaseSupplierSelect
                  value={field.value}
                  onChange={field.onChange}
                  error={form.formState.errors.header?.supplierId?.message}
                />
              </div>
            )}
          />
          <Input label="Invoice number" {...form.register('header.invoiceNumber')} />
          <Input label="Invoice date" type="date" {...form.register('header.invoiceDate')} />
          <Input label="Extra discount (₹)" type="number" step="0.01" {...form.register('header.extraDiscount')} />
          <Input label="Credit amount (₹)" type="number" step="0.01" {...form.register('header.creditAmount')} />
          <Input
            label="Cash discount (%)"
            type="number"
            step="0.01"
            {...form.register('header.cashDiscountPercent')}
          />
          <div className="flex flex-wrap items-end gap-4 md:col-span-2 lg:col-span-4">
            {[
              ['cash', 'Cash'],
              ['barcode', 'Barcode'],
              ['cd', 'CD'],
              ['hsn', 'HSN'],
              ['tcs', 'TCS'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={displayFlags[key]}
                  onChange={(event) => setDisplayFlags((prev) => ({ ...prev, [key]: event.target.checked }))}
                  className="rounded border-line"
                />
                {label}
              </label>
            ))}
          </div>
        </MotionForm>
      </Card>

      <Card
        title="Medicine Purchase Details"
        description="Scroll horizontally to see rate, tax, and totals columns."
        className="min-w-0 max-w-full overflow-hidden"
        action={
          <Button type="button" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => append(defaultPurchaseLine())}>
            Add Detail
          </Button>
        }
      >
        <div
          role="region"
          aria-label="Medicine purchase lines"
          className="max-w-full min-w-0 overflow-x-auto overflow-y-visible overscroll-x-contain rounded-lg border border-line [-webkit-overflow-scrolling:touch]"
        >
          <table className="w-max min-w-[96rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas text-left text-xs uppercase tracking-wide text-muted">
                <th className={`sticky left-0 z-[1] bg-canvas px-3 py-2.5 ${TABLE_COL.medicine}`}>Medicine</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.batch}`}>Batch</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.expiry}`}>Expiry</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.money}`}>Rate ₹</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.money}`}>MRP ₹</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.money}`}>Sell ₹</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.qty}`}>QTY</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.qty}`}>Free</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.pct}`}>Disc %</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.pct}`}>CGST %</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.pct}`}>SGST %</th>
                {displayFlags.hsn ? <th className={`px-3 py-2.5 ${TABLE_COL.hsn}`}>HSN</th> : null}
                <th className={`px-3 py-2.5 text-right ${TABLE_COL.total}`}>Line total</th>
                <th className={`px-3 py-2.5 ${TABLE_COL.action}`} />
              </tr>
            </thead>
            <tbody onFocusCapture={(event) => {
              const row = event.target.closest("tr[data-purchase-row]")
              if (row) setSelectedLineIndex(Number(row.dataset.purchaseRow))
            }} onClick={(event) => {
              const row = event.target.closest("tr[data-purchase-row]")
              if (row) setSelectedLineIndex(Number(row.dataset.purchaseRow))
            }}>
              {fields.map((field, index) => {
                const line = watchedLines[index] || {}
                const amounts = computePurchaseLineAmounts({
                  billedQuantity: line.billedQuantity,
                  freeQuantity: line.freeQuantity,
                  purchaseRate: line.purchaseRate,
                  discountPercent: line.discountPercent,
                  gstPercent: line.gstPercent,
                  gstSupplyType: watchedHeader?.gstSupplyType,
                })
                const cgstDisplay = Number(line.gstPercent) ? Number(line.gstPercent) / 2 : ''

                return (
                  <tr key={field.id} data-purchase-row={index} aria-selected={selectedLineIndex === index} className={`border-b border-line align-top ${selectedLineIndex === index ? "bg-info-soft/30" : ""}`}>
                    <td className={`sticky left-0 z-[1] bg-surface px-3 py-3 ${TABLE_COL.medicine}`}>
                      <PurchaseMedicineSearchCell
                        value={line.medicineName}
                        catalogueId={line.catalogueId}
                        medicineMode={line.medicineMode}
                        catalogueMedicines={catalogueMedicines}
                        categories={categories}
                        onNameChange={(name) => {
                          form.setValue(`lines.${index}.medicineName`, name)
                          if (!line.catalogueId) form.setValue(`lines.${index}.medicineMode`, 'custom')
                        }}
                        onSelectCatalogue={(row) => applyCatalogueToLine(index, row)}
                        onEnableCustom={() => {
                          form.setValue(`lines.${index}.medicineMode`, 'custom')
                          form.setValue(`lines.${index}.catalogueId`, '')
                        }}
                      />
                      {line.medicineMode === 'custom' ? (
                        <div className="mt-2 grid gap-2">
                          <PurchaseTableInput
                            placeholder="Generic name"
                            {...form.register(`lines.${index}.genericName`)}
                          />
                          <PurchaseTableInput
                            placeholder="Composition"
                            {...form.register(`lines.${index}.composition`)}
                          />
                        </div>
                      ) : null}
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.batch}`}>
                      <PurchaseTableInput {...form.register(`lines.${index}.batchNumber`)} />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.expiry}`}>
                      <PurchaseTableInput type="date" {...form.register(`lines.${index}.expiryDate`)} />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.money}`}>
                      <PurchaseTableInput
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...form.register(`lines.${index}.purchaseRate`)}
                      />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.money}`}>
                      <PurchaseTableInput
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...form.register(`lines.${index}.mrp`)}
                      />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.money}`}>
                      <PurchaseTableInput
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...form.register(`lines.${index}.sellingPrice`)}
                      />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.qty}`}>
                      <PurchaseTableInput type="number" inputMode="numeric" min="0" step="1" {...form.register(`lines.${index}.billedQuantity`)} />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.qty}`}>
                      <PurchaseTableInput type="number" inputMode="numeric" min="0" step="1" {...form.register(`lines.${index}.freeQuantity`)} />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.pct}`}>
                      <PurchaseTableInput
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        {...form.register(`lines.${index}.discountPercent`)}
                      />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.pct}`}>
                      <PurchaseTableInput
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        value={cgstDisplay === '' ? '' : cgstDisplay}
                        onChange={(event) => {
                          const half = Number(event.target.value) || 0
                          form.setValue(`lines.${index}.gstPercent`, half * 2)
                        }}
                      />
                    </td>
                    <td className={`px-3 py-3 ${TABLE_COL.pct}`}>
                      <PurchaseTableInput
                        type="number"
                        step="0.01"
                        value={cgstDisplay === '' ? '' : cgstDisplay}
                        readOnly
                        tabIndex={-1}
                        className="bg-canvas text-muted"
                      />
                    </td>
                    {displayFlags.hsn ? (
                      <td className={`px-3 py-3 ${TABLE_COL.hsn}`}>
                        <PurchaseTableInput {...form.register(`lines.${index}.hsn`)} />
                      </td>
                    ) : null}
                    <td className={`px-3 py-3 text-right font-medium text-ink ${TABLE_COL.total}`}>
                      ₹{amounts.lineTotal.toFixed(2)}
                    </td>
                    <td className={`px-2 py-3 ${TABLE_COL.action}`}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={fields.length < 2}
                        onClick={() => remove(index)}
                        aria-label="Remove line"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex justify-center">
          <Button type="button" variant="outline" leftIcon={<Plus className="h-4 w-4" />} onClick={() => append(defaultPurchaseLine())}>
            Add another medicine
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Purchase Summary">
          <PurchaseInvoiceSummary totals={invoiceTotals} />
        </Card>
        <Card title="Additional Information">
          <div className="space-y-4">
            <Input label="Placed order ID" {...form.register('header.placedOrderId')} />
            <Textarea label="Remarks" rows={4} {...form.register('header.remarks')} />
            <p className="rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-sm text-ink">
              Before saving, verify medicine, batch, expiry, quantity, GST, and pricing. Stock is posted immediately.
            </p>
          </div>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur">
        <ProjectFooter className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Button variant="outline" to={routePaths.pharmacy.inventoryAdd}>
            Back
          </Button>
          <MotionDiv className="flex gap-2">
            <Button type="button" variant="outline" onClick={clearAllEntries}>
              Clear entries
            </Button>
            <Button type="button" loading={saving} onClick={savePurchase}>
              Save purchase &amp; update stock
            </Button>
          </MotionDiv>
        </ProjectFooter>
      </div>

      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="Selected medicine details"
        description="Quick view of the currently selected purchase row."
      >
        {(() => {
          const line = form.getValues(`lines.${selectedLineIndex}`) || {}
          const details = [
            ['Medicine', line.medicineName],
            ['Batch', line.batchNumber],
            ['Expiry', line.expiryDate],
            ['Purchase rate', line.purchaseRate ? `₹${line.purchaseRate}` : '—'],
            ['MRP', line.mrp ? `₹${line.mrp}` : '—'],
            ['Quantity', line.billedQuantity ?? '—'],
            ['Free quantity', line.freeQuantity ?? '—'],
            ['GST', line.gstPercent ? `${line.gstPercent}%` : '—'],
            ['HSN', line.hsn],
          ]
          return <div className="grid grid-cols-2 gap-3">{details.map(([label, value]) => (
            <div key={label} className="rounded-lg bg-canvas p-3">
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-1 break-words text-sm font-medium text-ink">{value || '—'}</p>
            </div>
          ))}</div>
        })()}
      </Modal>

      <Modal
        open={labelPreviewOpen}
        onClose={() => setLabelPreviewOpen(false)}
        title="Medicine label details"
        description="Review the selected medicine and batch before printing a basic identification label."
        footer={<>
          <Button variant="outline" onClick={() => setLabelPreviewOpen(false)}>Close</Button>
          <Button onClick={() => {
            const line = form.getValues(`lines.${selectedLineIndex}`) || {}
            const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
            const printWindow = window.open('', '_blank', 'width=480,height=360')
            if (!printWindow) {
              toast.error('Allow pop-ups to print the label')
              return
            }
            printWindow.document.write(`<!doctype html><html><head><title>Medicine label</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111}.label{border:1px solid #bbb;padding:18px;max-width:320px}h2{font-size:18px;margin:0 0 12px}p{margin:6px 0;font-size:13px}.code{font-family:monospace;font-size:16px;letter-spacing:1px;margin-top:14px}</style></head><body><div class="label"><h2>${safe(line.medicineName || 'Medicine')}</h2><p>Batch: ${safe(line.batchNumber || 'Not entered')}</p><p>Expiry: ${safe(line.expiryDate || 'Not entered')}</p><p>MRP: ${safe(line.mrp ? `₹${line.mrp}` : 'Not entered')}</p><p class="code">Batch reference: ${safe(line.batchNumber || 'N/A')}</p></div><script>window.onload=()=>window.print()</script></body></html>`)
            printWindow.document.close()
            setLabelPreviewOpen(false)
          }}>Print label</Button>
        </>}
      >
        {(() => {
          const line = form.getValues(`lines.${selectedLineIndex}`) || {}
          return <div className="rounded-xl border-2 border-dashed border-line p-5 text-center">
            <p className="text-lg font-semibold text-ink">{line.medicineName || 'Medicine name not entered'}</p>
            <p className="mt-2 text-sm text-muted">Batch: {line.batchNumber || 'Not entered'}</p>
            <p className="text-sm text-muted">Expiry: {line.expiryDate || 'Not entered'}</p>
            <p className="text-sm text-muted">MRP: {line.mrp ? `₹${line.mrp}` : 'Not entered'}</p>
            <p className="mt-4 rounded bg-canvas p-2 font-mono text-sm">Batch reference: {line.batchNumber || 'N/A'}</p>
            <p className="mt-3 text-xs text-muted">This prints a basic medicine identification label. A scannable barcode requires a dedicated barcode value and barcode-generation integration.</p>
          </div>
        })()}
      </Modal>
    </div>
  )
}

function MotionForm(props) {
  return <form {...props} />
}

function MotionDiv({ className, ...props }) {
  return <div className={className} {...props} />
}

function ProjectFooter({ className, children }) {
  return <MotionDiv className={className}>{children}</MotionDiv>
}