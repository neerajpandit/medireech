import { DataTable } from '../../../../components/ui/DataTable'
import { StatusBadge } from '../../../../components/ui/StatusBadge'
import { formatDateTime } from '../../../../utils/format'
import { ReservationCountdown } from './ReservationCountdown'
import { ReservationRowActions } from './ReservationRowActions'

export function ReservationTable({
  rows,
  emptyTitle,
  emptyDescription,
  onView,
  onAccept,
  onReject,
  onReady,
  onCollected,
}) {
  const columns = [
    {
      key: 'code',
      header: 'Reservation ID',
      render: (row) => <span className="font-medium">{row.code}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => row.customer.name,
    },
    {
      key: 'medicines',
      header: 'Medicines',
      render: (row) => row.medicines.length,
      className: 'tabular-nums',
    },
    {
      key: 'requestedAt',
      header: 'Requested',
      render: (row) => formatDateTime(row.requestedAt),
    },
    {
      key: 'remaining',
      header: 'Time remaining',
      render: (row) => <ReservationCountdown expiresAt={row.expiresAt} status={row.status} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'min-w-[14rem]',
      render: (row) => (
        <ReservationRowActions
          reservation={row}
          onView={onView}
          onAccept={onAccept}
          onReject={onReject}
          onReady={onReady}
          onCollected={onCollected}
        />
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
