import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { Pagination } from '../../../components/ui/Pagination'
import { RESERVATION_STATUS } from '../../../constants/reservationStatus'
import { useCountdown } from '../../../hooks/useCountdown'
import { routePaths } from '../../../routes/routePaths'
import { formatClock, formatDateTime } from '../../../utils/format'

const PAGE_SIZE = 4

function ResponseClock({ expiresAt }) {
  const remaining = useCountdown(expiresAt)
  const urgent = !remaining.expired && remaining.minutes < 3

  return (
    <span className={`font-mono text-sm tabular-nums ${urgent || remaining.expired ? 'text-danger' : 'text-ink'}`}>
      {remaining.expired ? 'Expired' : formatClock(remaining)}
    </span>
  )
}

export function PendingReservations({ reservations, emptyDescription }) {
  const [page, setPage] = useState(1)
  const ordered = useMemo(
    () => [...reservations].sort((left, right) => new Date(left.expiresAt) - new Date(right.expiresAt)),
    [reservations],
  )
  const pageCount = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE))
  const visible = ordered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const columns = [
    { key: 'code', header: 'Reservation', render: (row) => <span className="font-medium">{row.code}</span> },
    { key: 'customer', header: 'Customer' },
    {
      key: 'items',
      header: 'Items',
      render: (row) => row.itemCount ?? row.medicines?.length ?? '—',
    },
    {
      key: 'requestedAt',
      header: 'Requested',
      render: (row) => (row.requestedAt ? formatDateTime(row.requestedAt) : '—'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const config = RESERVATION_STATUS[row.status] ?? RESERVATION_STATUS.PENDING
        return <Badge tone={config.tone}>{config.label}</Badge>
      },
    },
    {
      key: 'expiresAt',
      header: 'Response left',
      className: 'whitespace-nowrap',
      render: (row) => <ResponseClock expiresAt={row.expiresAt} />,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          to={`${routePaths.pharmacy.reservations}?reservation=${encodeURIComponent(row.id)}`}
        >
          View
        </Button>
      ),
    },
  ]

  return (
    <Card
      title="Pending reservations"
      description="Sorted by nearest expiry. Countdown uses each reservation’s expiresAt field."
      padded={false}
      action={
        ordered.length ? (
          <Link className="text-sm font-medium text-primary" to={routePaths.pharmacy.reservations}>
            All reservations
          </Link>
        ) : null
      }
    >
      {ordered.length === 0 ? (
        <p className="px-5 py-8 text-sm text-muted">
          {emptyDescription ?? 'No pending reservations in the queue.'}
        </p>
      ) : (
        <>
          <DataTable columns={columns} rows={visible} getRowKey={(row) => row.id} />
          <Pagination
            page={page}
            pageCount={pageCount}
            total={ordered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </Card>
  )
}
