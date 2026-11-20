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
import { InventoryAlerts } from '../components/InventoryAlerts'
import { PendingReservations } from '../components/PendingReservations'
import { ResponseWindow } from '../components/ResponseWindow'
import { useInventory } from '../context/InventoryProvider'
import { usePharmacyReservations } from '../context/PharmacyReservationsProvider'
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

  const { loadState: inventoryState, medicines, batches, ensureLoaded: loadInventory, retryLoad: retryInventory } =
    useInventory()
  const {
    loadState: reservationState,
    reservations,
    ensureLoaded: loadReservations,
    retryLoad: retryReservations,
  } = usePharmacyReservations()

  const [chartPreset, setChartPreset] = useState('last7')

  useEffect(() => {
    loadInventory()
    loadReservations()
  }, [loadInventory, loadReservations])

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
    inventoryState.status === 'idle' ||
    inventoryState.status === 'loading' ||
    reservationState.status === 'idle' ||
    reservationState.status === 'loading'

  const inventoryError = inventoryState.status === 'error'
  const reservationError = reservationState.status === 'error'

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`${greeting()}, ${firstName}`} description="Loading dashboard metrics…" />
        <DashboardSkeleton />
      </div>
    )
  }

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

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description={`${pharmacyName} in ${city}. Metrics below come from reservations and inventory providers.`}
        actions={
          <>
            <Badge tone={status.tone}>{status.label}</Badge>
            <Button to={routePaths.pharmacy.reservations} variant="outline">
              Reservations
            </Button>
          </>
        }
      />

      {inventoryError ? (
        <Card title="Inventory unavailable">
          <ErrorState title="Inventory metrics unavailable" description={inventoryState.error} onRetry={retryInventory} />
        </Card>
      ) : null}
      {reservationError ? (
        <Card title="Reservations unavailable">
          <ErrorState
            title="Reservation metrics unavailable"
            description={reservationState.error}
            onRetry={retryReservations}
          />
        </Card>
      ) : null}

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
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {!reservationError ? (
            <PendingReservations reservations={pendingRows} />
          ) : (
            <Card title="Pending reservations">
              <p className="text-sm text-muted">Reservation data is unavailable.</p>
            </Card>
          )}
        </div>
        {!reservationError ? <ResponseWindow reservation={soonest} /> : null}
      </section>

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
          {statusPie.length ? <SimplePieChart data={statusPie} /> : <ChartEmptyState title="No reservation statuses" />}
        </Card>
      </section>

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
        )}
      </Card>
    </div>
  )
}
