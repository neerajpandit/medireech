import { MoreHorizontal } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { formatDate, formatNumber } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { ExpiryStatusBadge } from './ExpiryStatusBadge'
import { StockStatusBadge } from './StockStatusBadge'

function StockQuantities({ row }) {
  return (
    <div className="space-y-0.5 text-sm tabular-nums">
      <p>
        <span className="text-muted">Phys </span>
        <span className="font-medium text-ink">{formatNumber(row.physicalStock)}</span>
      </p>
      <p>
        <span className="text-muted">Res </span>
        <span className="text-ink">{formatNumber(row.reservedStock)}</span>
      </p>
      <p>
        <span className="text-muted">Avail </span>
        <span className="font-medium text-primary">{formatNumber(row.availableStock)}</span>
      </p>
      {row.quarantinedStock != null ? (
        <p>
          <span className="text-muted">Quar </span>
          <span className="text-ink">{formatNumber(row.quarantinedStock)}</span>
        </p>
      ) : null}
    </div>
  )
}

export function InventoryTable({
  rows,
  emptyTitle,
  emptyDescription,
  onEditSettings,
  onOpenRowDrawer,
}) {
  const columns = [
    {
      key: 'medicine',
      header: 'Medicine',
      render: (row) => (
        <div className="min-w-[10rem]">
          <p className="font-medium text-ink">{row.name}</p>
          <p className="text-sm text-muted">
            {row.brand} · {row.strength}
          </p>
          {row.pharmacySku ? (
            <p className="text-xs text-muted">SKU {row.pharmacySku}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      className: 'hidden lg:table-cell max-w-[8rem]',
      render: (row) => (
        <span className="text-sm text-muted">{row.therapeuticCategoryName ?? '—'}</span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (row) => <StockQuantities row={row} />,
    },
    {
      key: 'threshold',
      header: 'Min',
      className: 'tabular-nums hidden xl:table-cell',
      render: (row) => formatNumber(row.lowStockThreshold),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div className="flex flex-col gap-1">
          <StockStatusBadge status={row.stockStatus} />
          {row.expiryStatus && row.expiryStatus !== 'NORMAL' ? (
            <ExpiryStatusBadge status={row.expiryStatus} />
          ) : null}
        </div>
      ),
    },
    {
      key: 'nearestExpiry',
      header: 'Nearest expiry',
      className: 'hidden md:table-cell',
      render: (row) => (row.nearestExpiry ? formatDate(row.nearestExpiry) : '—'),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'min-w-[11rem]',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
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
          <Button
            size="sm"
            variant="ghost"
            className="xl:hidden"
            aria-label="More fields"
            onClick={() => onOpenRowDrawer(row)}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="hidden md:block">
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.id}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
      />
    </div>
  )
}
