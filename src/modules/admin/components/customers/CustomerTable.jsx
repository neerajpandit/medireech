import { Eye } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatDate, formatDateTime } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { getTotalReservations } from '../../utils/customerQueries'
import { CustomerStatusBadge } from './CustomerStatusBadge'

export function CustomerTable({ rows, hasFilters }) {
  const columns = [
    {
      key: 'identity',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium">{row.fullName}</p>
          <p className="text-xs text-muted">{row.customerId}</p>
        </div>
      ),
    },
    { key: 'email', header: 'Email' },
    { key: 'mobile', header: 'Mobile' },
    {
      key: 'location',
      header: 'City / State',
      render: (row) => `${row.city}, ${row.state}`,
    },
    {
      key: 'registeredAt',
      header: 'Registration date',
      render: (row) => formatDate(row.registeredAt),
    },
    {
      key: 'reservations',
      header: 'Total reservations',
      render: (row) => getTotalReservations(row),
    },
    {
      key: 'lastActivityAt',
      header: 'Last activity',
      render: (row) => formatDateTime(row.lastActivityAt),
    },
    {
      key: 'status',
      header: 'Account status',
      render: (row) => <CustomerStatusBadge status={row.accountStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button size="sm" variant="ghost" leftIcon={<Eye className="h-4 w-4" />} to={routePaths.admin.customerDetail(row.id)}>
          View details
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyTitle={hasFilters ? 'No matching customers' : 'No customers yet'}
      emptyDescription={hasFilters ? 'Try adjusting search or filters.' : 'Customer accounts will appear here.'}
    />
  )
}

export function CustomerMobileList({ rows, hasFilters }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={hasFilters ? 'No matching customers' : 'No customers yet'}
        description={hasFilters ? 'Try adjusting search or filters.' : 'Customer accounts will appear here.'}
      />
    )
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <article key={row.id} className="rounded-card border border-line bg-surface p-4 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">{row.fullName}</p>
              <p className="text-xs text-muted">{row.customerId}</p>
            </div>
            <CustomerStatusBadge status={row.accountStatus} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-muted">Location</dt>
              <dd>
                {row.city}, {row.state}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Reservations</dt>
              <dd>{getTotalReservations(row)}</dd>
            </div>
          </dl>
          <Button className="mt-3" size="sm" variant="outline" to={routePaths.admin.customerDetail(row.id)}>
            View details
          </Button>
        </article>
      ))}
    </div>
  )
}
