import { zodResolver } from '@hookform/resolvers/zod'
import { History, Plus, Printer, Receipt, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { formatCurrency } from '../../../utils/format'
import { routePaths } from '../../../routes/routePaths'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { BarcodeScanPanel } from '../components/sales/BarcodeScanPanel'
import { OfflineSaleBillReceipt } from '../components/sales/OfflineSaleBillReceipt'
import { SaleMedicineSearchCell } from '../components/sales/SaleMedicineSearchCell'
import { PurchaseTableInput } from '../components/inventory/PurchaseTableInput'
import { useInventory } from '../context/InventoryProvider'
import {
  computeSaleBillTotals,
  computeSaleLineTotal,
  getDefaultUnitPrice,
  getInventorySellableQuantity,
} from '../utils/offlineSaleCalculations'
import {
  defaultSaleLine,
  emptyOfflineSaleFormValues,
  offlineSaleFormSchema,
  GENDER_OPTIONS,
  PAYMENT_MODES,
} from '../utils/offlineSaleSchemas'

export function OfflineSalePage() {
  const { ensureLoaded, medicines, batches, retryLoad } = useInventory()
  const [saving, setSaving] = useState(false)
  const [completedSale, setCompletedSale] = useState(null)
  const [pharmacyName, setPharmacyName] = useState('')

  const form = useForm({
    resolver: zodResolver(offlineSaleFormSchema),
    defaultValues: emptyOfflineSaleFormValues(),
  })

  const { fields, append, remove, update } = useFieldArray({ control: form.control, name: 'lines' })
  const linesWatch = form.watch('lines')
  const billDiscountPercentWatch = form.watch('billDiscountPercent')

  useEffect(() => {
    ensureLoaded()
    pharmacyApi
      .getMyProfile()
      .then((profile) => setPharmacyName(profile?.pharmacyName || ''))
      .catch(() => {})
  }, [ensureLoaded])

  const totals = useMemo(
    () => computeSaleBillTotals(linesWatch, billDiscountPercentWatch),
    [billDiscountPercentWatch, linesWatch],
  )

  const resetForNewSale = () => {
    form.reset(emptyOfflineSaleFormValues())
    setCompletedSale(null)
  }

  const addLineFromInventoryMatch = useCallback(
    (match) => {
      const existingIndex = linesWatch.findIndex((line) => line.inventoryId === match.inventoryId)
      if (existingIndex >= 0) {
        const currentQty = Number(linesWatch[existingIndex].quantity) || 0
        update(existingIndex, {
          ...linesWatch[existingIndex],
          quantity: Math.min(currentQty + 1, Number(linesWatch[existingIndex].sellableQuantity) || currentQty + 1),
        })
        return
      }

      const pricing = getDefaultUnitPrice(batches, match.inventoryId)
      const payload = {
        ...defaultSaleLine(),
        inventoryId: match.inventoryId,
        medicineName: match.medicineName,
        quantity: 1,
        unitPrice: pricing.unitPrice || '',
        maxMrp: pricing.maxMrp || '',
        sellableQuantity: match.sellableQuantity,
      }

      const emptyIndex = linesWatch.findIndex((line) => !line.inventoryId)
      if (emptyIndex >= 0) {
        update(emptyIndex, payload)
      } else {
        append(payload)
      }
    },
    [append, batches, linesWatch, update],
  )

  const handleInventorySelect = (index, row) => {
    // Substitute results carry their own price and stock from the server, which also
    // covers items outside the locally loaded inventory page.
    const pricing = row.pricing ?? getDefaultUnitPrice(batches, row.id)
    const sellable = row.sellable ?? getInventorySellableQuantity(batches, row.id)
    update(index, {
      ...linesWatch[index],
      inventoryId: row.id,
      catalogueId: row.catalogueId ?? '',
      medicineName: row.name,
      unitPrice: pricing.unitPrice || '',
      maxMrp: pricing.maxMrp || '',
      sellableQuantity: sellable,
    })
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSaving(true)
    try {
      const body = {
        patient: {
          name: values.patient.name.trim(),
          mobile: values.patient.mobile?.trim() || undefined,
          age: values.patient.age === '' ? undefined : Number(values.patient.age),
          gender: values.patient.gender || undefined,
          doctorName: values.patient.doctorName?.trim() || undefined,
          addressLine: values.patient.addressLine?.trim() || undefined,
        },
        paymentMode: values.paymentMode,
        billDiscountPercent: values.billDiscountPercent === '' ? 0 : Number(values.billDiscountPercent),
        notes: values.notes?.trim() || undefined,
        lines: values.lines.map((line) => ({
          inventoryId: line.inventoryId,
          quantity: Number(line.quantity),
          unitPrice: Number(line.unitPrice),
        })),
      }

      const result = await pharmacyApi.createOfflineSale(body)
      setCompletedSale(result.sale)
      await retryLoad()
      toast.success(`Bill ${result.sale.billNumber} saved · stock updated`)
    } catch (error) {
      toast.error(error.message ?? 'Could not complete sale')
    } finally {
      setSaving(false)
    }
  })

  return (
    <div className="pb-24">
      <PageHeader
        title="Counter sale"
        description="Bill walk-in customers, capture patient details, and deduct stock automatically (FEFO batches)."
        actions={
          <Button to={routePaths.pharmacy.saleHistory} variant="secondary">
            <History className="h-4 w-4 text-white" aria-hidden />
            <p className="text-white">Sale history</p>
          </Button>
        }
        className="mb-2"
      />

      {completedSale ? (
        <Card className="mx-auto mt-6 max-w-lg p-6">
          <div className="mb-4 flex items-center gap-2 text-success">
            <Receipt className="h-5 w-5" aria-hidden />
            <span className="font-medium">Sale completed</span>
          </div>
          <div id="offline-sale-bill-print">
            <OfflineSaleBillReceipt sale={completedSale} pharmacyName={pharmacyName} />
          </div>
          <div className="mt-6 flex flex-wrap gap-2 print:hidden">
            <Button type="button" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden />
              Print bill
            </Button>
            <Button type="button" onClick={resetForNewSale}>
              New sale
            </Button>
          </div>
        </Card>
      ) : (
        <form onSubmit={onSubmit} className="space-y-6 mt-2">
          <Card className="p-4 md:p-6">
            <h2 className="text-base font-semibold text-ink">Patient details</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Input label="Patient name *" {...form.register('patient.name')} error={form.formState.errors.patient?.name?.message} />
              <Input label="Mobile" inputMode="numeric" {...form.register('patient.mobile')} error={form.formState.errors.patient?.mobile?.message} />
              <Input label="Age" type="number" min="0" {...form.register('patient.age')} />
              <Select
                label="Gender"
                placeholder="Select gender"
                options={GENDER_OPTIONS}
                error={form.formState.errors.patient?.gender?.message}
                {...form.register('patient.gender')}
              />
              <Input label="Prescribing doctor" {...form.register('patient.doctorName')} />
              <Input label="Address" className="md:col-span-2" {...form.register('patient.addressLine')} />
            </div>
          </Card>

          <Card className="overflow-x-auto p-0">
            <div className="space-y-4 border-b border-line px-4 py-3">
              <h2 className="text-base font-semibold text-ink">Medicines</h2>
              <BarcodeScanPanel
                medicines={medicines}
                batches={batches}
                disabled={saving}
                onMatch={addLineFromInventoryMatch}
              />
            </div>
            <table className="min-w-[52rem] w-full text-sm">
              <thead className="bg-canvas text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-3 py-2.5">Medicine</th>
                  <th className="px-3 py-2.5 w-24">Qty</th>
                  <th className="px-3 py-2.5 w-28">Rate ₹</th>
                  <th className="px-3 py-2.5 w-28">Line ₹</th>
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody>
                {fields.map((field, index) => {
                  const line = linesWatch[index] || {}
                  const lineTotal = computeSaleLineTotal(line.quantity, line.unitPrice)
                  const lineErrors = form.formState.errors.lines?.[index]
                  return (
                    <tr key={field.id} className="border-t border-line align-top">
                      <td className="px-3 py-2">
                        <SaleMedicineSearchCell
                          value={line.medicineName}
                          inventoryId={line.inventoryId}
                          catalogueId={line.catalogueId}
                          medicines={medicines}
                          batches={batches}
                          onSelect={(row) => handleInventorySelect(index, row)}
                        />
                        {line.sellableQuantity ? (
                          <p className="mt-1 text-xs text-muted">Sellable: {line.sellableQuantity}</p>
                        ) : null}
                        {lineErrors?.inventoryId ? (
                          <p className="mt-1 text-xs text-danger">{lineErrors.inventoryId.message}</p>
                        ) : null}
                      </td>
                      <td className="px-3 py-2">
                        <PurchaseTableInput type="number" min="1" step="1" {...form.register(`lines.${index}.quantity`)} />
                        {lineErrors?.quantity ? (
                          <p className="mt-1 text-xs text-danger">{lineErrors.quantity.message}</p>
                        ) : null}
                      </td>
                      <td className="px-3 py-2">
                        <PurchaseTableInput type="number" min="0.01" step="0.01" {...form.register(`lines.${index}.unitPrice`)} />
                        {line.maxMrp ? <p className="mt-1 text-xs text-muted">MRP max {formatCurrency(line.maxMrp)}</p> : null}
                        {lineErrors?.unitPrice ? (
                          <p className="mt-1 text-xs text-danger">{lineErrors.unitPrice.message}</p>
                        ) : null}
                      </td>
                      <td className="px-3 py-2 font-medium text-ink">{formatCurrency(lineTotal)}</td>
                      <td className="px-2 py-2">
                        {fields.length > 1 ? (
                          <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} aria-label="Remove line">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="border-t border-line px-4 py-3">
              <Button type="button" variant="secondary" size="sm" onClick={() => append(defaultSaleLine())}>
                <Plus className="h-4 w-4" aria-hidden />
                Add medicine
              </Button>
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1fr_minmax(18rem,22rem)]">
            <Card className="p-4 md:p-6">
              <h2 className="text-base font-semibold text-ink">Payment & notes</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Select
                  label="Payment mode"
                  options={PAYMENT_MODES}
                  error={form.formState.errors.paymentMode?.message}
                  {...form.register('paymentMode')}
                />
                <Input
                  label="Bill discount %"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  hint={totals.discountPercent > 0 ? `₹ ${totals.discount.toFixed(2)} off subtotal` : undefined}
                  error={form.formState.errors.billDiscountPercent?.message}
                  {...form.register('billDiscountPercent')}
                />
              </div>
              <Textarea className="mt-4" label="Notes (optional)" rows={3} {...form.register('notes')} />
            </Card>

            <Card className="p-4 md:p-6">
              <h2 className="text-base font-semibold text-ink">Bill summary</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <SummaryRow label="Lines" value={totals.lineCount} />
                <SummaryRow label="Subtotal" value={formatCurrency(totals.subtotal)} />
                <SummaryRow
                  label={totals.discountPercent > 0 ? `Discount (${totals.discountPercent}%)` : 'Discount'}
                  value={`-${formatCurrency(totals.discount)}`}
                />
                <SummaryRow label="Payable" value={formatCurrency(totals.grandTotal)} strong />
              </dl>
            </Card>
          </div>

          <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">Stock is deducted on save using earliest-expiry batches.</p>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : `Complete sale · ${formatCurrency(totals.grandTotal)}`}
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

function SummaryRow({ label, value, strong }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'border-t border-line pt-2 text-base font-semibold text-ink' : ''}`}>
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}