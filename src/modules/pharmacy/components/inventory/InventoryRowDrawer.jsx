import { Drawer } from '../../../../components/ui/Drawer'
import { formatDate, formatNumber } from '../../../../utils/format'
import { ExpiryStatusBadge } from './ExpiryStatusBadge'
import { StockStatusBadge } from './StockStatusBadge'

export function InventoryRowDrawer({ open, row, onClose }) {
  if (!row) {
    return <Drawer open={open} title="Medicine details" onClose={onClose} />
  }

  return (
    <Drawer
      open={open}
      title={row.name}
      description={[row.brand, row.strength].filter(Boolean).join(' · ')}
      onClose={onClose}
      layout="panel"
    >
      <dl className="space-y-4 text-sm">
        <div>
          <dt className="text-muted">Generic name</dt>
          <dd className="font-medium text-ink">{row.genericName ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Composition</dt>
          <dd className="text-ink">{row.composition}</dd>
        </div>
        <div>
          <dt className="text-muted">Pharmacy SKU</dt>
          <dd className="text-ink">{row.pharmacySku ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Category</dt>
          <dd className="text-ink">{row.therapeuticCategoryName ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Manufacturer</dt>
          <dd className="text-ink">{row.manufacturer ?? '—'}</dd>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-muted">Physical</dt>
            <dd className="tabular-nums font-medium text-ink">{formatNumber(row.physicalStock)}</dd>
          </div>
          <div>
            <dt className="text-muted">Reserved</dt>
            <dd className="tabular-nums font-medium text-ink">{formatNumber(row.reservedStock)}</dd>
          </div>
          {row.quarantinedStock != null ? (
            <div>
              <dt className="text-muted">Quarantined</dt>
              <dd className="tabular-nums font-medium text-ink">{formatNumber(row.quarantinedStock)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted">Available</dt>
            <dd className="tabular-nums font-medium text-ink">{formatNumber(row.availableStock)}</dd>
          </div>
        </div>
        <div>
          <dt className="text-muted">Minimum threshold</dt>
          <dd className="tabular-nums text-ink">{formatNumber(row.lowStockThreshold)}</dd>
        </div>
        <div className="flex flex-wrap gap-2">
          <StockStatusBadge status={row.stockStatus} />
          <ExpiryStatusBadge status={row.expiryStatus} />
        </div>
        <div>
          <dt className="text-muted">Nearest batch expiry</dt>
          <dd className="text-ink">{row.nearestExpiry ? formatDate(row.nearestExpiry) : '—'}</dd>
        </div>
        <p className="text-xs text-muted">
          Reserved quantities in mock data are static and not synced with live reservations.
        </p>
      </dl>
    </Drawer>
  )
}
