import { Building2, CalendarClock, ClipboardList, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { ActivityList } from '../../../components/ui/ActivityList'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { ChartEmptyState } from '../../../components/ui/ChartEmptyState'
import { DataTable } from '../../../components/ui/DataTable'
import { Select } from '../../../components/ui/Select'
import { SimpleBarChart } from '../../../components/ui/SimpleBarChart'
import { SimplePieChart } from '../../../components/ui/SimplePieChart'
import { Skeleton } from '../../../components/ui/Skeleton'
import { StatCard } from '../../../components/ui/StatCard'
import { PageHeader } from '../../../components/layout/PageHeader'
import { APPLICATION_STATUS } from '../../../constants/pharmacyApplications'
import { adminApi } from '../../../services/adminApi'
import { formatDate, formatNumber } from '../../../utils/format'
import { analyticsRangeFromPreset, mapVerificationStatus } from '../utils/adminMappers'

const applicationColumns = [
  {
    key: 'pharmacy',
    header: 'Pharmacy',
    render: (row) => <span className="font-medium">{row.pharmacyName}</span>,
  },
  {
    key: 'code',
    header: 'Code',
    render: (row) => row.pharmacyCode ?? '—',
  },
  {
    key: 'submittedAt',
    header: 'Submitted',
    render: (row) => formatDate(row.createdAt),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => {
      const status = mapVerificationStatus(row.verificationStatus)
      const config = APPLICATION_STATUS[status] ?? { label: status, tone: 'neutral' }
      return <Badge tone={config.tone}>{config.label}</Badge>
    },
  },
]

function DashboardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <Skeleton key={index} className="h-24" />
      ))}
    </div>
  )
}

export function AdminDashboard() {
  const [overview, setOverview] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [chartPreset, setChartPreset] = useState('last7')

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    const range = analyticsRangeFromPreset(chartPreset)

    Promise.all([adminApi.dashboardOverview(), adminApi.dashboardAnalytics(range)])
      .then(([overviewData, analyticsData]) => {
        if (cancelled) return
        setOverview(overviewData)
        setAnalytics(analyticsData)
        setStatus('success')
        setError(null)
      })
      .catch((loadError) => {
        if (cancelled) return
        setStatus('error')
        setError(loadError.message ?? 'Failed to load dashboard.')
      })

    return () => {
      cancelled = true
    }
  }, [chartPreset])

  const applicationPie = useMemo(() => {
    if (!overview) return []
    return [
      { name: 'Pending', value: overview.pharmacies.pendingApplications },
      { name: 'Approved', value: overview.pharmacies.approvedPharmacies },
      { name: 'Rejected', value: overview.pharmacies.rejectedApplications },
    ].filter((row) => row.value > 0)
  }, [overview])

  const approvedVsSuspendedPie = useMemo(() => {
    if (!overview) return []
    return [
      { name: 'Active pharmacies', value: overview.pharmacies.activePharmacies },
      { name: 'Suspended', value: overview.pharmacies.suspendedPharmacies },
    ].filter((row) => row.value > 0)
  }, [overview])

  const reservationTrend = useMemo(
    () =>
      (analytics?.reservationTrends || []).map((row) => ({
        day: row.period,
        reservations: row.count,
      })),
    [analytics],
  )

  const recentAudit = useMemo(
    () =>
      (overview?.platformActivity.recentAuditActivities || []).map((entry) => ({
        id: String(entry.id),
        text: `${entry.action} · ${entry.resourceType}`,
        at: entry.createdAt,
      })),
    [overview],
  )

  if (status === 'loading') {
    return (
      <div className="space-y-6">
        <PageHeader title="Platform overview" description="Loading metrics from the admin API…" />
        <DashboardSkeleton />
      </div>
    )
  }

  if (status === 'error' || !overview) {
    return (
      <ErrorState
        title="Dashboard could not be loaded"
        description={error ?? 'Try again.'}
        onRetry={() => window.location.reload()}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform overview"
<<<<<<< HEAD
        description="Live Super Admin metrics from the MediReech API."
=======
        description="Live Super Admin metrics from the MediReach API."
>>>>>>> origin/feature/frontend-integration
      />

      <Card title="Activity date range" description="Applies to reservation and registration trend charts.">
        <Select
          label="Range"
          value={chartPreset}
          onChange={(event) => setChartPreset(event.target.value)}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'last7', label: 'Last 7 days' },
            { value: 'last30', label: 'Last 30 days' },
            { value: 'last90', label: 'Last 90 days' },
          ]}
        />
      </Card>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total pharmacies" value={overview.pharmacies.totalPharmacies} icon={Building2} tone="primary" />
        <StatCard
          label="Pending applications"
          value={overview.pharmacies.pendingApplications}
          tone="pending"
          icon={ClipboardList}
        />
        <StatCard
          label="Approved pharmacies"
          value={overview.pharmacies.approvedPharmacies}
          icon={Building2}
          tone="success"
        />
        <StatCard
          label="Suspended pharmacies"
          value={overview.pharmacies.suspendedPharmacies}
          tone="danger"
          icon={Building2}
        />
        <StatCard
          label="Active pharmacies"
          value={overview.pharmacies.activePharmacies}
          tone="primary"
          icon={Building2}
        />
        <StatCard label="Total customers" value={overview.customers.totalCustomers} icon={Users} tone="info" />
        <StatCard label="Active customers" value={overview.customers.activeCustomers} icon={Users} tone="success" />
        <StatCard
          label="Total reservations"
          value={overview.reservations.totalReservations}
          icon={CalendarClock}
          tone="primary"
        />
        <StatCard
          label="Pending reservations"
          value={overview.reservations.pendingReservations}
          tone="pending"
          icon={CalendarClock}
        />
        <StatCard
          label="Collected reservations"
          value={overview.reservations.collectedReservations}
          icon={CalendarClock}
          tone="success"
        />
        <StatCard
          label="Captured payments"
          value={overview.payments.successfulPayments}
          tone="success"
        />
        <StatCard
          label="Captured amount"
          value={formatNumber(overview.payments.totalCapturedAmountRupees)}
          tone="primary"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2" title="Recent pharmacy applications" padded={false}>
          <DataTable
            columns={applicationColumns}
            rows={overview.platformActivity.recentPharmacyRegistrations}
            getRowKey={(row) => String(row.id)}
            emptyTitle="No applications"
          />
        </Card>
        <Card title="Application status mix">
          {applicationPie.length ? <SimplePieChart data={applicationPie} /> : <ChartEmptyState title="No applications" />}
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card title="Active vs suspended">
          {approvedVsSuspendedPie.length ? <SimplePieChart data={approvedVsSuspendedPie} /> : <ChartEmptyState />}
        </Card>
        <Card className="lg:col-span-2" title="Recent reservations">
          <ul className="space-y-2 text-sm">
            {overview.platformActivity.recentReservations.length ? (
              overview.platformActivity.recentReservations.map((row) => (
                <li key={String(row.id)} className="flex justify-between gap-2">
                  <span className="font-medium text-ink">{row.reservationCode}</span>
                  <span className="text-muted">{row.status}</span>
                </li>
              ))
            ) : (
              <li className="text-muted">No reservations yet.</li>
            )}
          </ul>
        </Card>
      </section>

      <Card title="Reservation trend" description="From dashboard analytics for the selected range.">
        {reservationTrend.length ? (
          <SimpleBarChart data={reservationTrend} seriesLabel="Reservations" />
        ) : (
          <ChartEmptyState title="No reservations in range" />
        )}
      </Card>

      <Card title="Recent platform activity" description="Latest audit events.">
        {recentAudit.length ? <ActivityList items={recentAudit} /> : <p className="text-sm text-muted">No audit events yet.</p>}
      </Card>
    </div>
  )
}
