import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatDate, formatNumber } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { ExpiryStatusBadge } from './ExpiryStatusBadge'
import { StockStatusBadge } from './StockStatusBadge'

export function InventoryMobileList({ rows, emptyTitle, emptyDescription, onEditSettings, onOpenRowDrawer }) {
  if (!rows.length) {
    return (
      <div className="md:hidden">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    )
  }

  return (
    <ul className="space-y-3 md:hidden">
      {rows.map((row) => (
        <li key={row.id}>
          <Card padded className="shadow-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">{row.name}</p>
                <p className="text-sm text-muted">
                  {row.brand} · {row.strength}
                </p>
                {row.pharmacySku ? <p className="text-xs text-muted">SKU {row.pharmacySku}</p> : null}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <StockStatusBadge status={row.stockStatus} />
                {row.expiryStatus && row.expiryStatus !== 'NORMAL' ? (
                  <ExpiryStatusBadge status={row.expiryStatus} />
                ) : null}
              </div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted">Physical</dt>
                <dd className="font-medium tabular-nums text-ink">{formatNumber(row.physicalStock)}</dd>
              </div>
              <div>
                <dt className="text-muted">Available</dt>
                <dd className="font-medium tabular-nums text-ink">{formatNumber(row.availableStock)}</dd>
              </div>
              <div>
                <dt className="text-muted">Reserved</dt>
                <dd className="tabular-nums text-ink">{formatNumber(row.reservedStock)}</dd>
              </div>
              <div>
                <dt className="text-muted">Min threshold</dt>
                <dd className="tabular-nums text-ink">{formatNumber(row.lowStockThreshold)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted">Nearest expiry</dt>
                <dd className="text-ink">{row.nearestExpiry ? formatDate(row.nearestExpiry) : '—'}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
              <Button size="sm" variant="ghost" to={routePaths.pharmacy.medicineDetails(row.id)}>
                Details
              </Button>
              <Button
                size="sm"
                variant="ghost"
                to={`${routePaths.pharmacy.medicineDetails(row.id)}#batches`}
              >
                Batches
              </Button>
              <Button size="sm" variant="outline" onClick={() => onEditSettings(row)}>
                Settings
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onOpenRowDrawer(row)}>
                More info
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
