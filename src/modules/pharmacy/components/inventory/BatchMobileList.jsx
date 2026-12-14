import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatCurrency, formatDate, formatNumber } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { BatchStatusBadge } from './BatchStatusBadge'
import { ExpiryStatusBadge } from './ExpiryStatusBadge'

export function BatchMobileList({
  medicineId,
  rows,
  canManage = false,
  onView,
  onAdjust,
  emptyTitle,
  emptyDescription,
}) {
  if (!rows.length) {
    return (
      <div className="md:hidden">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    )
  }

  return (
    <ul className="space-y-3 px-4 pb-4 md:hidden sm:px-5">
      {rows.map((row) => (
        <li key={row.id}>
          <Card padded className="shadow-none">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">{row.batchNumber}</p>
                <p className="text-sm text-muted">Exp {formatDate(row.expiryDate)}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <BatchStatusBadge status={row.presentationStatus ?? row.resolvedStatus} />
                {row.expiryStatus && row.expiryStatus !== 'NORMAL' ? (
                  <ExpiryStatusBadge status={row.expiryStatus} />
                ) : null}
              </div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted">Available</dt>
                <dd className="font-medium text-ink">{formatNumber(row.availableQuantity)}</dd>
              </div>
              <div>
                <dt className="text-muted">Physical</dt>
                <dd className="font-medium text-ink">{formatNumber(row.physicalQuantity)}</dd>
              </div>
              <div>
                <dt className="text-muted">Selling / MRP</dt>
                <dd className="text-ink">
                  {formatCurrency(row.sellingPrice)} / {formatCurrency(row.mrp ?? row.sellingPrice)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Reserved</dt>
                <dd className="text-ink">{formatNumber(row.reservedQuantity)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
              <Button size="sm" variant="ghost" onClick={() => onView(row)}>
                View
              </Button>
              {canManage ? (
                <>
                  <Button size="sm" variant="outline" to={routePaths.pharmacy.editBatch(medicineId, row.id)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={row.presentationStatus === 'EXPIRED'}
                    onClick={() => onAdjust(row)}
                  >
                    Adjust stock
                  </Button>
                </>
              ) : null}
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
