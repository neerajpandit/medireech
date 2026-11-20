import { Card } from '../../../../components/ui/Card'
import { ChartEmptyState } from '../../../../components/ui/ChartEmptyState'
import { DataTable } from '../../../../components/ui/DataTable'
import { Pagination } from '../../../../components/ui/Pagination'
import { SimpleBarChart } from '../../../../components/ui/SimpleBarChart'
import { SimpleHorizontalBarChart } from '../../../../components/ui/SimpleHorizontalBarChart'
import { SimpleLineChart } from '../../../../components/ui/SimpleLineChart'
import { SimplePieChart } from '../../../../components/ui/SimplePieChart'
import { StatCard } from '../../../../components/ui/StatCard'
import { StatusBadge } from '../../../../components/ui/StatusBadge'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { formatDateTime, formatNumber } from '../../../../utils/format'

export function ReportsReservationTab({
  metrics,
  trend,
  statusDistribution,
  medicineDemand,
  responseTrend,
  tableRows,
  tablePage,
  tablePageCount,
  tableTotal,
  pageSize,
  onPageChange,
  searchQuery,
  onSearchQueryChange,
  emptyTitle,
  emptyDescription,
}) {
  const columns = [
    { key: 'code', header: 'Reservation ID', render: (row) => <span className="font-medium">{row.code}</span> },
    { key: 'requestedAt', header: 'Request date', render: (row) => formatDateTime(row.requestedAt) },
    { key: 'customer', header: 'Customer', render: (row) => row.customer.name },
    { key: 'medicines', header: 'Medicines', render: (row) => row.medicineSummary },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'responseTime',
      header: 'Response time',
      render: (row) => (row.responseTimeMinutes === null ? '—' : `${row.responseTimeMinutes} min`),
    },
    { key: 'pickupStatus', header: 'Pickup status', render: (row) => row.pickupStatus },
  ]

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total requests" value={metrics.total} tone="primary" />
        <StatCard
          label="Acceptance rate"
          value={metrics.acceptanceLabel ?? '—'}
          hint={`${metrics.eligibleCount} eligible requests (excludes cancelled)`}
          tone="info"
        />
        <StatCard label="Rejection rate" value={metrics.rejectionLabel ?? '—'} tone="danger" />
        <StatCard label="Expiration rate" value={metrics.expirationLabel ?? '—'} tone="neutral" />
        <StatCard
          label="Pickup completion rate"
          value={metrics.pickupLabel ?? '—'}
          hint={`${metrics.confirmedCount} confirmed in range`}
          tone="success"
        />
        <StatCard
          label="Average response time"
          value={metrics.avgResponse === null ? '—' : `${formatNumber(metrics.avgResponse)} min`}
          tone="pending"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card title="Reservation trend">
          {trend.length ? <SimpleLineChart data={trend} /> : <ChartEmptyState />}
        </Card>
        <Card title="Status distribution">
          {statusDistribution.length ? <SimplePieChart data={statusDistribution} /> : <ChartEmptyState />}
        </Card>
        <Card title="Most requested medicines">
          {medicineDemand.length ? (
            <SimpleHorizontalBarChart data={medicineDemand} />
          ) : (
            <ChartEmptyState />
          )}
        </Card>
        <Card title="Daily reservation activity">
          {trend.length ? <SimpleBarChart data={trend} xKey="label" /> : <ChartEmptyState />}
        </Card>
        <Card title="Response-time trend" className="lg:col-span-2">
          {responseTrend.length ? (
            <SimpleLineChart data={responseTrend} dataKey="minutes" seriesLabel="Minutes" />
          ) : (
            <ChartEmptyState title="No response-time trend" description="Needs reservations with response timestamps." />
          )}
        </Card>
      </section>

      <Card title="Reservation report" padded={false}>
        <div className="border-b border-line px-4 py-4 sm:px-5">
          <SearchInput
            label="Search"
            placeholder="Reservation ID or customer"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
          />
        </div>
        <div className="hidden md:block">
          <DataTable
            columns={columns}
            rows={tableRows}
            getRowKey={(row) => row.id}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
          />
        </div>
        <div className="md:hidden">
          {!tableRows.length ? (
            <div className="p-5">
              <ChartEmptyState title={emptyTitle} description={emptyDescription} />
            </div>
          ) : (
            <ul className="space-y-3 p-4">
              {tableRows.map((row) => (
                <li key={row.id} className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-ink">{row.code}</p>
                    <StatusBadge status={row.status} />
                  </div>
                  <p className="text-muted">{row.customer.name}</p>
                  <p className="mt-2 text-ink">{row.medicineSummary}</p>
                  <p className="mt-1 text-muted">{formatDateTime(row.requestedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        {tableTotal > 0 ? (
          <Pagination
            page={tablePage}
            pageCount={tablePageCount}
            total={tableTotal}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        ) : null}
      </Card>
    </div>
  )
}
