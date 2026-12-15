import {
  AlertTriangle,
  BadgeCheck,
  Clock3,
  Package,
  PackageCheck,
  PackageX,
  Timer,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { ActivityList } from '../../../components/ui/ActivityList'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ChartEmptyState } from '../../../components/ui/ChartEmptyState'
import { Select } from '../../../components/ui/Select'
import { SimpleBarChart } from '../../../components/ui/SimpleBarChart'
import { SimplePieChart } from '../../../components/ui/SimplePieChart'
import { Skeleton } from '../../../components/ui/Skeleton'
import { StatCard } from '../../../components/ui/StatCard'
import { PageHeader } from '../../../components/layout/PageHeader'
import { STATUS } from '../../../constants/status'
import { useAuth } from '../../../hooks/useAuth'
import { greeting } from '../../../utils/greeting'
import { routePaths } from '../../../routes/routePaths'
<<<<<<< HEAD
=======
import { PharmacyDashboardBusinessSections } from '../components/dashboard/PharmacyDashboardBusinessSections'
>>>>>>> origin/feature/frontend-integration
import { InventoryAlerts } from '../components/InventoryAlerts'
import { PendingReservations } from '../components/PendingReservations'
import { ResponseWindow } from '../components/ResponseWindow'
import { useInventory } from '../context/InventoryProvider'
import { usePharmacyReservations } from '../context/PharmacyReservationsProvider'
<<<<<<< HEAD
import {
  buildDailyReservationTrend,
  buildInventoryDashboardAlerts,
  buildPharmacyInventoryKpis,
  buildPharmacyRecentActivity,
  buildReservationStatusDistribution,
  buildWeeklyReservationVolume,
  calculatePharmacyReservationKpis,
  selectPendingReservationsForDashboard,
} from '../utils/pharmacyDashboardQueries'
import { resolveDateRange } from '../utils/reportCalculations'
=======
import { usePharmacyDashboardOverview } from '../hooks/usePharmacyDashboardOverview'
import {
  buildInventoryDashboardAlerts,
  buildReservationStatusDistribution,
  selectPendingReservationsForDashboard,
} from '../utils/pharmacyDashboardQueries'
import {
  defaultCustomRangeInputs,
  formatRangeLabel,
  PHARMACY_DASHBOARD_DATE_PRESETS,
} from '../utils/pharmacyDashboardRange'
>>>>>>> origin/feature/frontend-integration

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}

export function PharmacyDashboard() {
  const user = useAuth()
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const pharmacyName = user?.pharmacyName ?? 'Your pharmacy'
  const city = user?.city ?? '—'
  const status = STATUS.active

<<<<<<< HEAD
=======
  const defaults = defaultCustomRangeInputs()
  const [datePreset, setDatePreset] = useState('last30')
  const [customStart, setCustomStart] = useState(defaults.start)
  const [customEnd, setCustomEnd] = useState(defaults.end)

  const { overview, loadState: overviewState, reload: reloadOverview } = usePharmacyDashboardOverview(
    datePreset,
    customStart,
    customEnd,
  )

>>>>>>> origin/feature/frontend-integration
  const { loadState: inventoryState, medicines, batches, ensureLoaded: loadInventory, retryLoad: retryInventory } =
    useInventory()
  const {
    loadState: reservationState,
    reservations,
    ensureLoaded: loadReservations,
    retryLoad: retryReservations,
  } = usePharmacyReservations()

<<<<<<< HEAD
  const [chartPreset, setChartPreset] = useState('last7')

=======
>>>>>>> origin/feature/frontend-integration
  useEffect(() => {
    loadInventory()
    loadReservations()
  }, [loadInventory, loadReservations])

<<<<<<< HEAD
  const chartRange = useMemo(() => resolveDateRange(chartPreset, '', ''), [chartPreset])

  const reservationKpis = useMemo(() => calculatePharmacyReservationKpis(reservations), [reservations])
  const inventoryKpis = useMemo(
    () => buildPharmacyInventoryKpis(medicines, batches),
    [medicines, batches],
  )
  const pendingRows = useMemo(() => selectPendingReservationsForDashboard(reservations), [reservations])
  const soonest = pendingRows[0] ?? null
  const alerts = useMemo(() => buildInventoryDashboardAlerts(medicines, batches), [medicines, batches])
  const weeklyActivity = useMemo(
    () => buildWeeklyReservationVolume(reservations, chartRange),
    [reservations, chartRange],
  )
  const dailyTrend = useMemo(
    () => buildDailyReservationTrend(reservations, chartRange),
    [reservations, chartRange],
  )
  const statusPie = useMemo(() => buildReservationStatusDistribution(reservations), [reservations])
  const recentActivity = useMemo(
    () => buildPharmacyRecentActivity(reservations, batches),
    [reservations, batches],
  )

  const loading =
=======
  const rangeLabel = formatRangeLabel(datePreset, customStart, customEnd)

  const reservationKpis = overview?.reservations ?? null
  const inventorySnapshot = overview?.inventory ?? null

  const pendingRows = useMemo(() => selectPendingReservationsForDashboard(reservations), [reservations])
  const soonest = pendingRows[0] ?? null
  const alerts = useMemo(() => buildInventoryDashboardAlerts(medicines, batches), [medicines, batches])

  const reservationDailyTrend =
    overview?.reservations?.dailyTrend?.map((row) => ({
      day: row.date,
      reservations: row.reservations,
    })) ?? []

  const statusPie = useMemo(() => {
    if (!reservationKpis?.byStatus) {
      return []
    }
    const rows = Object.entries(reservationKpis.byStatus).flatMap(([status, count]) =>
      Array.from({ length: count }, (_, index) => ({ id: `${status}_${index}`, status })),
    )
    return buildReservationStatusDistribution(rows)
  }, [reservationKpis])

  const overviewLoading = overviewState.status === 'loading' || overviewState.status === 'idle'
  const providersBooting =
>>>>>>> origin/feature/frontend-integration
    inventoryState.status === 'idle' ||
    inventoryState.status === 'loading' ||
    reservationState.status === 'idle' ||
    reservationState.status === 'loading'

  const inventoryError = inventoryState.status === 'error'
  const reservationError = reservationState.status === 'error'

<<<<<<< HEAD
  if (loading) {
=======
  if (overviewLoading && providersBooting) {
>>>>>>> origin/feature/frontend-integration
    return (
      <div className="space-y-6">
        <PageHeader title={`${greeting()}, ${firstName}`} description="Loading dashboard metrics…" />
        <DashboardSkeleton />
      </div>
    )
  }

<<<<<<< HEAD
  if (inventoryError && reservationError) {
    return (
      <ErrorState
        title="Could not load dashboard data"
        description={`${inventoryState.error} ${reservationState.error}`}
        onRetry={() => {
          retryInventory()
          retryReservations()
        }}
      />
    )
  }

=======
>>>>>>> origin/feature/frontend-integration
  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${firstName}`}
<<<<<<< HEAD
        description={`${pharmacyName} in ${city}. Metrics below come from reservations and inventory providers.`}
=======
        description={`${pharmacyName} in ${city}. Business metrics are aggregated on the server for your pharmacy.`}
>>>>>>> origin/feature/frontend-integration
        actions={
          <>
            <Badge tone={status.tone}>{status.label}</Badge>
            <Button to={routePaths.pharmacy.reservations} variant="outline">
              Reservations
            </Button>
          </>
        }
      />

<<<<<<< HEAD
      {inventoryError ? (
        <Card title="Inventory unavailable">
          <ErrorState title="Inventory metrics unavailable" description={inventoryState.error} onRetry={retryInventory} />
        </Card>
      ) : null}
      {reservationError ? (
        <Card title="Reservations unavailable">
          <ErrorState
            title="Reservation metrics unavailable"
=======
      <Card title="Dashboard date range" description="Applies to financial and reservation aggregates in this view.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label="Period"
            value={datePreset}
            onChange={(event) => setDatePreset(event.target.value)}
            options={PHARMACY_DASHBOARD_DATE_PRESETS}
          />
          {datePreset === 'custom' ? (
            <>
              <label className="block text-sm">
                <span className="text-muted">From</span>
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2"
                  value={customStart}
                  onChange={(event) => setCustomStart(event.target.value)}
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">To</span>
                <input
                  type="date"
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2"
                  value={customEnd}
                  onChange={(event) => setCustomEnd(event.target.value)}
                />
              </label>
            </>
          ) : null}
        </div>
      </Card>

      {overviewState.status === 'error' ? (
        <ErrorState
          title="Business overview unavailable"
          description={overviewState.error}
          onRetry={reloadOverview}
        />
      ) : null}

      {overviewState.status === 'success' && overview ? (
        <PharmacyDashboardBusinessSections overview={overview} rangeLabel={rangeLabel} />
      ) : overviewLoading ? (
        <DashboardSkeleton />
      ) : null}

      {inventoryError ? (
        <Card title="Inventory alerts unavailable">
          <ErrorState title="Inventory provider error" description={inventoryState.error} onRetry={retryInventory} />
        </Card>
      ) : null}
      {reservationError ? (
        <Card title="Reservation queue unavailable">
          <ErrorState
            title="Reservation provider error"
>>>>>>> origin/feature/frontend-integration
            description={reservationState.error}
            onRetry={retryReservations}
          />
        </Card>
      ) : null}

<<<<<<< HEAD
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total reservations" value={reservationKpis.total} tone="primary" icon={Package} />
        <StatCard label="Pending" value={reservationKpis.pending} hint="Response window open" tone="pending" icon={Clock3} />
        <StatCard label="Confirmed" value={reservationKpis.confirmed} tone="info" icon={BadgeCheck} />
        <StatCard label="Ready for pickup" value={reservationKpis.readyForPickup} tone="primary" icon={PackageCheck} />
        <StatCard label="Collected" value={reservationKpis.collected} tone="neutral" icon={PackageCheck} />
        <StatCard
          label="Rejected / expired"
          value={reservationKpis.rejected + reservationKpis.expired}
          tone="danger"
          icon={Timer}
        />
        <StatCard label="Medicines in inventory" value={inventoryKpis.totalMedicines} tone="info" icon={Package} />
        <StatCard label="Low stock medicines" value={inventoryKpis.lowStock} tone="pending" icon={AlertTriangle} />
        <StatCard label="Expiring soon" value={inventoryKpis.expiringSoon} tone="pending" icon={AlertTriangle} />
        <StatCard label="Out of stock" value={inventoryKpis.outOfStock} tone="danger" icon={PackageX} />
=======
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Reservations in period</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total reservations"
            value={reservationKpis?.total ?? '—'}
            hint={rangeLabel}
            tone="primary"
            icon={Package}
          />
          <StatCard label="Pending" value={reservationKpis?.pending ?? '—'} hint="Response window open" tone="pending" icon={Clock3} />
          <StatCard label="Confirmed" value={reservationKpis?.confirmed ?? '—'} tone="info" icon={BadgeCheck} />
          <StatCard label="Ready for pickup" value={reservationKpis?.readyForPickup ?? '—'} tone="primary" icon={PackageCheck} />
          <StatCard label="Collected" value={reservationKpis?.collected ?? '—'} tone="neutral" icon={PackageCheck} />
          <StatCard
            label="Rejected / expired"
            value={
              reservationKpis ? (reservationKpis.rejected ?? 0) + (reservationKpis.expired ?? 0) : '—'
            }
            tone="danger"
            icon={Timer}
          />
          <StatCard
            label="Medicines in inventory"
            value={inventorySnapshot?.totalMedicines ?? '—'}
            hint="As-of snapshot"
            tone="info"
            icon={Package}
          />
          <StatCard
            label="Low stock medicines"
            value={inventorySnapshot?.lowStock ?? '—'}
            tone="pending"
            icon={AlertTriangle}
          />
          <StatCard
            label="Expiring soon (batches)"
            value={inventorySnapshot?.expiringSoon ?? '—'}
            tone="pending"
            icon={AlertTriangle}
          />
          <StatCard
            label="Out of stock"
            value={inventorySnapshot?.outOfStock ?? '—'}
            tone="danger"
            icon={PackageX}
          />
        </div>
>>>>>>> origin/feature/frontend-integration
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {!reservationError ? (
            <PendingReservations reservations={pendingRows} />
          ) : (
            <Card title="Pending reservations">
<<<<<<< HEAD
              <p className="text-sm text-muted">Reservation data is unavailable.</p>
=======
              <p className="text-sm text-muted">Reservation queue is unavailable.</p>
>>>>>>> origin/feature/frontend-integration
            </Card>
          )}
        </div>
        {!reservationError ? <ResponseWindow reservation={soonest} /> : null}
      </section>

<<<<<<< HEAD
      <Card title="Chart date range" description="Filters trend charts only — headline totals remain lifetime counts.">
        <Select
          label="Range"
          value={chartPreset}
          onChange={(event) => setChartPreset(event.target.value)}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'last7', label: 'Last 7 days' },
            { value: 'last30', label: 'Last 30 days' },
            { value: 'thisMonth', label: 'This month' },
          ]}
        />
      </Card>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2" title="Weekly reservation volume" description="By day of week in selected range.">
          {weeklyActivity.length ? <SimpleBarChart data={weeklyActivity} /> : <ChartEmptyState title="No reservations in range" />}
        </Card>
        <Card title="Reservation status mix" description="All reservations in the mock dataset.">
=======
      <section className="grid gap-4 lg:grid-cols-3">
        <Card
          className="min-w-0 lg:col-span-2"
          title="Daily reservation trend"
          description={`Requests created in ${rangeLabel}.`}
        >
          {reservationDailyTrend.length ? (
            <SimpleBarChart data={reservationDailyTrend} seriesLabel="Reservations" />
          ) : (
            <ChartEmptyState title="No reservations in range" />
          )}
        </Card>
        <Card title="Reservation status mix" description={`Counts in ${rangeLabel}.`}>
>>>>>>> origin/feature/frontend-integration
          {statusPie.length ? <SimplePieChart data={statusPie} /> : <ChartEmptyState title="No reservation statuses" />}
        </Card>
      </section>

<<<<<<< HEAD
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2" title="Daily reservation trend" description="Opened in the selected date range.">
          {dailyTrend.length ? <SimpleBarChart data={dailyTrend} seriesLabel="Reservations" /> : <ChartEmptyState />}
        </Card>
        {!inventoryError ? <InventoryAlerts alerts={alerts} /> : null}
      </section>

      <Card title="Recent activity" description="From reservation history and batch adjustments in mock data.">
        {recentActivity.length ? (
          <ActivityList items={recentActivity} />
        ) : (
          <p className="text-sm text-muted">No recent activity recorded.</p>
=======
      {!inventoryError ? (
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2" />
          <InventoryAlerts alerts={alerts} />
        </section>
      ) : null}

      <Card title="Reservation activity feed" description="Latest reservation status history from loaded queue.">
        {reservations.length ? (
          <ActivityList
            items={reservations.slice(0, 6).map((row) => ({
              id: row.id,
              at: row.requestedAt,
              text: `${row.code} · ${row.status}`,
            }))}
          />
        ) : (
          <p className="text-sm text-muted">No reservation activity loaded.</p>
>>>>>>> origin/feature/frontend-integration
        )}
      </Card>
    </div>
  )
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/feature/frontend-integration
