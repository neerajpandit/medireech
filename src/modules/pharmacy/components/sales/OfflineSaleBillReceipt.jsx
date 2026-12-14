import { formatCurrency } from '../../../../utils/format'
import { PAYMENT_MODES } from '../../utils/offlineSaleSchemas'

export function OfflineSaleBillReceipt({ sale, pharmacyName }) {
  if (!sale) return null

  const paymentLabel = PAYMENT_MODES.find((mode) => mode.value === sale.paymentMode)?.label ?? sale.paymentMode

  return (
    <div className="space-y-4 text-sm text-ink print:text-black">
      <div className="text-center">
        <p className="text-lg font-semibold">{pharmacyName || 'Pharmacy'}</p>
        <p className="text-xs text-muted">Retail sale bill (offline counter)</p>
        <p className="mt-2 font-mono text-sm">{sale.billNumber}</p>
        <p className="text-xs text-muted">{new Date(sale.createdAt).toLocaleString()}</p>
      </div>

      <dl className="grid gap-1 rounded-lg border border-line p-3">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Patient</dt>
          <dd className="font-medium">{sale.patient.name}</dd>
        </div>
        {sale.patient.mobile ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Mobile</dt>
            <dd>{sale.patient.mobile}</dd>
          </div>
        ) : null}
        {sale.patient.doctorName ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Doctor</dt>
            <dd>{sale.patient.doctorName}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Payment</dt>
          <dd>{paymentLabel}</dd>
        </div>
      </dl>

      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-muted">
            <th className="py-2 pr-2">Medicine</th>
            <th className="py-2 px-2 text-right">Qty</th>
            <th className="py-2 px-2 text-right">Rate</th>
            <th className="py-2 pl-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {sale.lines.map((line) => (
            <tr key={line.id || line.medicineName} className="border-b border-line/60">
              <td className="py-2 pr-2">{line.medicineName}</td>
              <td className="py-2 px-2 text-right">{line.quantity}</td>
              <td className="py-2 px-2 text-right">{formatCurrency(line.unitPrice)}</td>
              <td className="py-2 pl-2 text-right">{formatCurrency(line.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto max-w-xs space-y-1">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd>{formatCurrency(sale.subtotal)}</dd>
        </div>
        {sale.discountAmount > 0 ? (
          <div className="flex justify-between">
            <dt className="text-muted">
              Discount{sale.discountPercent != null && sale.discountPercent > 0 ? ` (${sale.discountPercent}%)` : ''}
            </dt>
            <dd>-{formatCurrency(sale.discountAmount)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatCurrency(sale.grandTotal)}</dd>
        </div>
      </dl>
    </div>
  )
}