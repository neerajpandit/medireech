import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { formatCurrency, formatDate, formatNumber } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { BatchStatusBadge } from './BatchStatusBadge'
import { ExpiryStatusBadge } from './ExpiryStatusBadge'

export function BatchTable({
  medicineId,
  rows,
  canManage = false,
  showQuarantine = false,
  onView,
  onAdjust,
  emptyTitle,
  emptyDescription,
}) {
  const columns = [
    {
      key: 'batchNumber',
      header: 'Batch',
      render: (row) => (
        <div>
          <p className="font-medium">{row.batchNumber}</p>
          {row.manufacturer ? <p className="text-xs text-muted">{row.manufacturer}</p> : null}
        </div>
      ),
    },
    {
      key: 'expiryDate',
      header: 'Expiry',
      render: (row) => formatDate(row.expiryDate),
    },
    {
      key: 'receivedDate',
      header: 'Received',
      className: 'hidden lg:table-cell',
      render: (row) => (row.receivedDate ? formatDate(row.receivedDate) : '—'),
    },
    {
      key: 'physicalQuantity',
      header: 'Physical',
      className: 'tabular-nums',
      render: (row) => formatNumber(row.physicalQuantity),
    },
    {
      key: 'reservedQuantity',
      header: 'Reserved',
      className: 'tabular-nums hidden md:table-cell',
      render: (row) => formatNumber(row.reservedQuantity),
    },
    ...(showQuarantine
      ? [
          {
            key: 'quarantinedQuantity',
            header: 'Quar.',
            className: 'tabular-nums hidden xl:table-cell',
            render: (row) => formatNumber(row.quarantinedQuantity ?? 0),
          },
        ]
      : []),
    {
      key: 'availableQuantity',
      header: 'Available',
      className: 'tabular-nums',
      render: (row) => formatNumber(row.availableQuantity),
    },
    {
      key: 'pricing',
      header: 'Price / MRP',
      className: 'hidden md:table-cell',
      render: (row) => (
        <span className="text-sm">
          {formatCurrency(row.sellingPrice)} / {formatCurrency(row.mrp ?? row.sellingPrice)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div className="flex flex-col gap-1">
          <BatchStatusBadge status={row.presentationStatus ?? row.resolvedStatus} />
          {row.expiryStatus && row.expiryStatus !== 'NORMAL' ? (
            <ExpiryStatusBadge status={row.expiryStatus} />
          ) : null}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'min-w-[12rem]',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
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
