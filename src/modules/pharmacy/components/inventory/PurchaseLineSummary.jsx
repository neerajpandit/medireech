import { useMemo } from 'react'
import { formatCurrency } from '../../../../utils/format'
import { computePurchaseLineAmounts } from '../../utils/purchaseCalculations'

export function PurchaseLineSummary({ watch }) {
  const billedQuantity = watch('billedQuantity')
  const freeQuantity = watch('freeQuantity')
  const purchaseRate = watch('purchaseRate')
  const discountPercent = watch('discountPercent')
  const gstPercent = watch('gstPercent')
  const gstSupplyType = watch('gstSupplyType')

  const amounts = useMemo(
    () =>
      computePurchaseLineAmounts({
        billedQuantity,
        freeQuantity,
        purchaseRate,
        discountPercent,
        gstPercent,
        gstSupplyType,
      }),
    [billedQuantity, discountPercent, freeQuantity, gstPercent, gstSupplyType, purchaseRate],
  )

  return (
    <div className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm">
      <p className="font-medium text-ink">Line calculation</p>
      <dl className="mt-2 grid gap-2 sm:grid-cols-2">
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">Stock units (billed + free)</dt>
          <dd className="font-medium tabular-nums text-ink">{amounts.physicalQuantity}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">Gross</dt>
          <dd className="font-medium tabular-nums text-ink">{formatCurrency(amounts.grossAmount)}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">Discount</dt>
          <dd className="font-medium tabular-nums text-ink">−{formatCurrency(amounts.discountAmount)}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">Taxable</dt>
          <dd className="font-medium tabular-nums text-ink">{formatCurrency(amounts.taxableAmount)}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">CGST</dt>
          <dd className="font-medium tabular-nums text-ink">{formatCurrency(amounts.cgst)}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">SGST</dt>
          <dd className="font-medium tabular-nums text-ink">{formatCurrency(amounts.sgst)}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block">
          <dt className="text-muted">IGST</dt>
          <dd className="font-medium tabular-nums text-ink">{formatCurrency(amounts.igst)}</dd>
        </div>
        <div className="flex justify-between gap-2 sm:block sm:col-span-2">
          <dt className="text-muted">Line total (excl. round-off)</dt>
          <dd className="text-base font-semibold tabular-nums text-ink">{formatCurrency(amounts.lineTotal)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted">
        Same fields will be used when you upload or review purchase invoices. Stock posted only after goods receiving in a
        later phase; manual add posts stock now for one-off entries.
      </p>
    </div>
  )
}