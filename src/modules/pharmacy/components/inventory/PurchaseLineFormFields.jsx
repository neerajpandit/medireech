import { Input } from '../../../../components/ui/Input'
import { GST_SUPPLY_TYPES } from '../../utils/purchaseCalculations'

export function PurchaseLineFormFields({ register, errors, packSize, manufacturerDefault }) {
  return (
    <div className="space-y-6">
      <h3 className="text-sm font-semibold text-ink">Invoice reference (optional)</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Invoice number" error={errors.invoiceNumber?.message} {...register('invoiceNumber')} />
        <Input label="Invoice date" type="date" error={errors.invoiceDate?.message} {...register('invoiceDate')} />
      </div>

      <h3 className="text-sm font-semibold text-ink">Medicine line</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Pack size" value={packSize || '—'} readOnly disabled className="bg-canvas" />
        <Input
          label="Manufacturer"
          hint={manufacturerDefault ? `Catalogue default: ${manufacturerDefault}` : undefined}
          error={errors.manufacturer?.message}
          {...register('manufacturer')}
        />
        <Input label="HSN / SAC" error={errors.hsn?.message} {...register('hsn')} />
        <Input label="Batch number" error={errors.batchNumber?.message} {...register('batchNumber')} />
        <Input
          label="Manufacturing date"
          type="date"
          hint="Optional"
          error={errors.manufacturingDate?.message}
          {...register('manufacturingDate')}
        />
        <Input label="Expiry date" type="date" error={errors.expiryDate?.message} {...register('expiryDate')} />
        <Input label="Received date" type="date" error={errors.receivedDate?.message} {...register('receivedDate')} />
      </div>

      <h3 className="text-sm font-semibold text-ink">Quantities</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Billed quantity"
          type="number"
          min="0"
          step="1"
          error={errors.billedQuantity?.message}
          {...register('billedQuantity')}
        />
        <Input
          label="Free quantity"
          type="number"
          min="0"
          step="1"
          hint="Included in stock; not added to taxable value"
          error={errors.freeQuantity?.message}
          {...register('freeQuantity')}
        />
      </div>

      <h3 className="text-sm font-semibold text-ink">Pricing & tax</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Purchase rate (₹ / unit)"
          type="number"
          min="0"
          step="0.01"
          error={errors.purchaseRate?.message}
          {...register('purchaseRate')}
        />
        <Input
          label="Discount %"
          type="number"
          min="0"
          max="100"
          step="0.01"
          error={errors.discountPercent?.message}
          {...register('discountPercent')}
        />
        <Input label="MRP (₹)" type="number" min="0" step="0.01" error={errors.mrp?.message} {...register('mrp')} />
        <Input
          label="Selling price (₹)"
          type="number"
          min="0"
          step="0.01"
          error={errors.sellingPrice?.message}
          {...register('sellingPrice')}
        />
        <Input label="GST %" type="number" min="0" max="100" step="0.01" error={errors.gstPercent?.message} {...register('gstPercent')} />
        <div className="space-y-1">
          <label className="text-sm font-medium text-ink" htmlFor="gstSupplyType">
            GST split
          </label>
          <select
            id="gstSupplyType"
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
            {...register('gstSupplyType')}
          >
            <option value={GST_SUPPLY_TYPES.INTRA_STATE}>CGST + SGST (intra-state)</option>
            <option value={GST_SUPPLY_TYPES.INTER_STATE}>IGST (inter-state)</option>
          </select>
          {errors.gstSupplyType?.message ? (
            <p className="text-sm text-error">{errors.gstSupplyType.message}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}