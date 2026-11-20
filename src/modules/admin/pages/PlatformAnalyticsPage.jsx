import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { ChartEmptyState } from '../../../components/ui/ChartEmptyState'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { SimpleBarChart } from '../../../components/ui/SimpleBarChart'
import { SimpleLineChart } from '../../../components/ui/SimpleLineChart'
import { SimplePieChart } from '../../../components/ui/SimplePieChart'
import { StatCard } from '../../../components/ui/StatCard'
import { RESERVATION_STATUS } from '../../../constants/reservationStatus'
import { SERVICE_AREA_STATUS } from '../../../constants/serviceAreas'
import { TICKET_STATUS_LABELS } from '../../../constants/supportTickets'
import { adminApi } from '../../../services/adminApi'
import { mapCustomerFromApi } from '../utils/adminMappers'
import { useMedicineCatalogue } from '../context/MedicineCatalogueProvider'
import { usePlatformReservations } from '../context/PlatformReservationsProvider'
import { useServiceAreas } from '../context/ServiceAreasProvider'
import { useSupportTickets } from '../context/SupportTicketsProvider'
import { calculateCustomerKpis } from '../utils/customerQueries'
import { calculateMedicineKpis } from '../utils/medicineQueries'
import {
  calculatePlatformKpis,
  filterByDateRange,
  resolvePlatformDateRange,
} from '../utils/platformReservationQueries'
import { calculateSupportKpis } from '../utils/supportTicketQueries'

function buildReservationTrend(reservations, range) {
  const scoped = filterByDateRange(reservations, range)
  const buckets = {}
  for (const row of scoped) {
    const label = new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    buckets[label] = (buckets[label] ?? 0) + 1
  }
  return Object.entries(buckets).map(([label, reservations]) => ({ label, reservations }))
}

function buildStatusPie(reservations, range) {
  const scoped = filterByDateRange(reservations, range)
  const counts = scoped.reduce((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1
    return acc
  }, {})
  return Object.entries(counts).map(([status, value]) => ({
    name: RESERVATION_STATUS[status]?.label ?? status,
    value,
  }))
}

function buildTicketBar(tickets, range) {
  const scoped = filterByDateRange(tickets, range, 'createdAt')
  const counts = scoped.reduce((acc, ticket) => {
    acc[ticket.status] = (acc[ticket.status] ?? 0) + 1
    return acc
  }, {})
  return Object.entries(counts).map(([status, value]) => ({
    day: TICKET_STATUS_LABELS[status] ?? status,
    reservations: value,
  }))
}

export function PlatformAnalyticsPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const [customers, setCustomers] = useState([])
  const [customerState, setCustomerState] = useState({ status: 'loading', error: null })
  const { ensureLoaded: loadMedicines, loadState: medicineState, medicines, suggestions } = useMedicineCatalogue()
  const { ensureLoaded: loadReservations, loadState: reservationState, reservations, investigations } = usePlatformReservations()
  const { ensureLoaded: loadTickets, loadState: ticketState, tickets } = useSupportTickets()
  const { ensureLoaded: loadAreas, loadState: areaState, areas } = useServiceAreas()

  const [datePreset, setDatePreset] = useState('last30')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  useEffect(() => {
    let cancelled = false
    adminApi
      .listCustomers({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
      .then((result) => {
        if (cancelled) return
        setCustomers((result.data.customers || []).map((row) => mapCustomerFromApi(row)))
        setCustomerState({ status: 'success', error: null })
      })
      .catch((error) => {
        if (cancelled) return
        setCustomerState({ status: 'error', error: error.message ?? 'Failed to load customers.' })
      })
    loadMedicines()
    loadReservations()
    loadTickets()
    loadAreas()
    return () => {
      cancelled = true
    }
  }, [loadMedicines, loadReservations, loadTickets, loadAreas])

  const dateRange = useMemo(
    () => resolvePlatformDateRange(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd],
  )

  const reservationKpis = useMemo(
    () => calculatePlatformKpis(reservations, investigations, dateRange),
    [reservations, investigations, dateRange],
  )
  const customerKpis = useMemo(() => calculateCustomerKpis(customers), [customers])
  const medicineKpis = useMemo(() => calculateMedicineKpis(medicines, suggestions), [medicines, suggestions])
  const supportKpis = useMemo(() => calculateSupportKpis(tickets, dateRange), [tickets, dateRange])
  const areaKpis = useMemo(
    () => ({
      total: areas.length,
      active: areas.filter((a) => a.status === SERVICE_AREA_STATUS.ACTIVE).length,
    }),
    [areas],
  )

  const trend = useMemo(() => buildReservationTrend(reservations, dateRange), [reservations, dateRange])
  const statusPie = useMemo(() => buildStatusPie(reservations, dateRange), [reservations, dateRange])
  const ticketBar = useMemo(() => buildTicketBar(tickets, dateRange), [tickets, dateRange])

  const loading =
    [customerState, medicineState, reservationState, ticketState, areaState].some(
      (state) => state.status === 'loading' || state.status === 'idle',
    )

  const errored = [customerState, medicineState, reservationState, ticketState, areaState].find((state) => state.status === 'error')

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Platform Analytics'} description={route?.handle?.description} />
        <PageLoadingState label="Loading analytics…" />
      </div>
    )
  }

  if (errored) {
    return <ErrorState title="Could not load analytics" description={errored.error} onRetry={() => window.location.reload()} />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Platform Analytics'}
        description="Read-only operational overview — reservation KPIs respect the selected date range."
      />

      <Card title="Date range">
        <div className="grid gap-4 md:grid-cols-3">
          <Select
            label="Preset"
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value)}
            options={[
              { value: '', label: 'All time' },
              { value: 'last7', label: 'Last 7 days' },
              { value: 'last30', label: 'Last 30 days' },
              { value: 'custom', label: 'Custom range' },
            ]}
          />
          {datePreset === 'custom' ? (
            <>
              <Input label="From" type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
              <Input label="To" type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </>
          ) : null}
        </div>
      </Card>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Reservations (range)" value={reservationKpis.total} tone="primary" />
        <StatCard label="Customers (total)" value={customerKpis.total} tone="info" />
        <StatCard label="Medicines in catalogue" value={medicineKpis.total} tone="primary" />
        <StatCard label="Open support tickets" value={supportKpis.open} tone="pending" />
        <StatCard label="Acceptance rate" value={reservationKpis.acceptanceRate != null ? `${reservationKpis.acceptanceRate.toFixed(1)}%` : '—'} tone="primary" />
        <StatCard label="Escalated investigations" value={reservationKpis.escalated} tone="danger" />
        <StatCard label="Active service areas" value={areaKpis.active} tone="success" />
        <StatCard label="Pending suggestions" value={medicineKpis.pendingSuggestions} tone="pending" />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card title="Reservation trend">
          {trend.length ? <SimpleLineChart data={trend} seriesLabel="Reservations" /> : <ChartEmptyState title="No reservation data" />}
        </Card>
        <Card title="Reservation status mix">
          {statusPie.length ? <SimplePieChart data={statusPie} /> : <ChartEmptyState title="No status distribution" />}
        </Card>
        <Card title="Support tickets by status">
          {ticketBar.length ? (
            <SimpleBarChart data={ticketBar} dataKey="reservations" xKey="day" seriesLabel="Tickets" />
          ) : (
            <ChartEmptyState title="No ticket data" />
          )}
        </Card>
      </section>

      <p className="text-xs text-muted">Operations Admin has read-only access. Metrics are aggregated from live Super Admin APIs.</p>
    </div>
  )
}
