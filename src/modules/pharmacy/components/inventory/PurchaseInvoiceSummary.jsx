import { formatCurrency } from '../../../../utils/format'

export function PurchaseInvoiceSummary({ totals }) {
  if (!totals) return null

  const rows = [
    ['Total items', totals.totalItems],
    ['Total purchase quantity', totals.totalBilledQuantity ?? 0],
    ['Total free quantity', totals.totalFreeQuantity ?? 0],
    ['Total received quantity', totals.totalQuantity],
    ['Gross purchase', formatCurrency(totals.grossPurchase)],
    ['Item discounts', formatCurrency(totals.itemDiscounts)],
    ['Extra discount', formatCurrency(totals.extraDiscount)],
    ['Cash discount', formatCurrency(totals.cashDiscount)],
    ['Taxable value', formatCurrency(totals.taxableValue)],
    ['GST total', formatCurrency(totals.gstTotal)],
    ...(Number(totals.igstTotal) > 0
      ? [['IGST', formatCurrency(totals.igstTotal)]]
      : [
          ['CGST', formatCurrency(totals.cgstTotal)],
          ['SGST', formatCurrency(totals.sgstTotal)],
        ]),
    ['Invoice total', formatCurrency(totals.invoiceTotal)],
    ['Credit amount', formatCurrency(totals.creditAmount)],
    ['Round off', formatCurrency(totals.roundOff)],
  ]

  return (
    <div className="space-y-4">
      <dl className="space-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="rounded-lg bg-ink px-4 py-3 text-center text-surface">
        <p className="text-xs uppercase tracking-wide text-surface/80">Final payable amount</p>
        <p className="text-2xl font-semibold">{formatCurrency(totals.finalAmount)}</p>
      </div>
    </div>
  )
}