import { Eye } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { StatusBadge } from '../../../../components/ui/StatusBadge'
import { formatDateTime } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { ReservationCountdown } from '../../../pharmacy/components/reservations/ReservationCountdown'
import { formatDurationMs, responseDurationMs } from '../../utils/platformReservationQueries'
import { InvestigationStatusBadge } from './InvestigationStatusBadge'
import { IssuePriorityBadge } from './IssuePriorityBadge'

export function PlatformReservationTable({ rows, investigations, hasFilters }) {
  const invMap = Object.fromEntries(investigations.map((row) => [row.reservationId, row]))

  const columns = [
    {
      key: 'code',
      header: 'Reservation ID',
      render: (row) => (
        <div>
          <p className="font-medium">{row.code}</p>
          {row.status === 'PENDING' ? (
            <p className="text-xs text-pending">Pending — no stock hold</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div>
          <p>{row.customer.name}</p>
          <p className="text-xs text-muted">{row.customerId}</p>
        </div>
      ),
    },
    {
      key: 'pharmacy',
      header: 'Pharmacy',
      render: (row) => (
        <div>
          <p>{row.pharmacyName}</p>
          <p className="text-xs text-muted">{row.pharmacyId}</p>
        </div>
      ),
    },
    {
      key: 'medicines',
      header: 'Medicines',
      render: (row) => row.medicineCount,
      className: 'tabular-nums',
    },
    {
      key: 'requestedAt',
      header: 'Requested',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'response',
      header: 'Pharmacy response',
      render: (row) => {
        const ms = responseDurationMs(row)
        return ms != null ? formatDurationMs(ms) : '—'
      },
    },
    {
      key: 'remaining',
      header: 'Time remaining',
      render: (row) =>
        row.status === 'PENDING' && row.expiresAt ? (
          <ReservationCountdown expiresAt={row.expiresAt} status={row.status} />
        ) : row.status === 'PENDING' ? (
          <span className="text-sm text-muted">Unavailable</span>
        ) : (
          <span className="text-sm text-muted">—</span>
        ),
    },
    {
      key: 'status',
      header: 'Reservation status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'investigation',
      header: 'Investigation',
      render: (row) => <InvestigationStatusBadge status={invMap[row.id]?.status ?? 'NONE'} />,
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <IssuePriorityBadge priority={invMap[row.id]?.priority} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />} to={routePaths.admin.reservationDetail(row.id)}>
          View
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyTitle={hasFilters ? 'No matching reservations' : 'No reservations'}
      emptyDescription={hasFilters ? 'Adjust filters or date range.' : 'Platform reservation records will appear here.'}
    />
  )
}

export function PlatformReservationMobileList({ rows, investigations, hasFilters }) {
  const invMap = Object.fromEntries(investigations.map((row) => [row.reservationId, row]))

  if (!rows.length) {
    return (
      <EmptyState
        title={hasFilters ? 'No matching reservations' : 'No reservations'}
        description={hasFilters ? 'Adjust filters or date range.' : 'Platform reservation records will appear here.'}
      />
    )
  }

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li
          key={row.id}
          className={`rounded-xl border bg-surface p-4 shadow-sm ${row.status === 'PENDING' ? 'border-pending' : 'border-border'}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">{row.code}</p>
              <p className="text-xs text-muted">{row.customer.name}</p>
            </div>
            <StatusBadge status={row.status} />
          </div>
          <p className="mt-2 text-sm text-muted">{row.pharmacyName}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <InvestigationStatusBadge status={invMap[row.id]?.status ?? 'NONE'} />
            <IssuePriorityBadge priority={invMap[row.id]?.priority} />
          </div>
          {row.status === 'PENDING' ? (
            <p className="mt-2 text-sm">
              SLA remaining:{' '}
              {row.expiresAt ? (
                <ReservationCountdown expiresAt={row.expiresAt} status={row.status} className="inline" />
              ) : (
                'Unavailable'
              )}
            </p>
          ) : null}
          <Button className="mt-3" size="sm" variant="outline" to={routePaths.admin.reservationDetail(row.id)}>
            View details
          </Button>
        </li>
      ))}
    </ul>
  )
}
