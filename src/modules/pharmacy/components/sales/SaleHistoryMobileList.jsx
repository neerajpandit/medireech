import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatCurrency, formatDateTime } from '../../../../utils/format'

export function SaleHistoryMobileList({ rows, emptyTitle, emptyDescription, onSelect }) {
  if (!rows.length) {
    return (
      <div className="lg:hidden">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    )
  }

  return (
    <ul className="space-y-3 p-4 lg:hidden sm:p-5">
      {rows.map((row) => (
        <li key={row.id}>
          <button
            type="button"
            className="w-full text-left"
            onClick={() => onSelect(row)}
          >
            <Card padded className="shadow-none">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-sm font-medium text-ink">{row.billNumber}</p>
                  <p className="text-sm text-muted">{formatDateTime(row.createdAt)}</p>
                </div>
                <p className="shrink-0 text-sm font-medium tabular-nums text-ink">
                  {formatCurrency(row.grandTotal)}
                </p>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="col-span-2">
                  <dt className="text-muted">Patient</dt>
                  <dd className="font-medium text-ink">{row.patientName}</dd>
                  {row.patientMobile ? <dd className="text-xs text-muted">{row.patientMobile}</dd> : null}
                </div>
                <div>
                  <dt className="text-muted">Items</dt>
                  <dd className="tabular-nums text-ink">{row.lineCount}</dd>
                </div>
                <div>
                  <dt className="text-muted">Payment</dt>
                  <dd className="text-ink">{row.paymentLabel}</dd>
                </div>
              </dl>
            </Card>
          </button>
        </li>
      ))}
    </ul>
  )
}