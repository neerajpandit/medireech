import { AlertTriangle, Download, Flag, Timer } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { StatCard } from '../../../components/ui/StatCard'
import { RESERVATION_STATUS } from '../../../constants/reservationStatus'
import {
  PlatformReservationFilters,
} from '../components/reservations/PlatformReservationFilters'
import {
  PlatformReservationMobileList,
  PlatformReservationTable,
} from '../components/reservations/PlatformReservationTable'
import { usePlatformReservations } from '../context/PlatformReservationsProvider'
import {
  buildPlatformReservationsCsv,
  calculatePlatformKpis,
  filterByDateRange,
  filterPlatformReservations,
  formatDurationMs,
  paginatePlatformRows,
  resolvePlatformDateRange,
  sortPlatformReservations,
  uniqueCities,
  uniquePharmacyOptions,
  uniqueStates,
} from '../utils/platformReservationQueries'

const defaultFilters = {
  search: '',
  status: '',
  investigationStatus: '',
  priority: '',
  pharmacyId: '',
  city: '',
  state: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  sortKey: 'newest',
}

export function PlatformReservationsPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Platform Reservations'
  const description =
    route?.handle?.description ?? 'Monitor reservations across pharmacies with controlled investigation tools.'

  const { loadState, reservations, investigations, ensureLoaded, retryLoad } = usePlatformReservations()
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const dateRange = useMemo(
    () => resolvePlatformDateRange(filters.datePreset, filters.customStart, filters.customEnd),
    [filters.datePreset, filters.customStart, filters.customEnd],
  )

  const scopedReservations = useMemo(
    () => filterByDateRange(reservations, dateRange),
    [reservations, dateRange],
  )

  const kpis = useMemo(
    () => calculatePlatformKpis(reservations, investigations, dateRange),
    [reservations, investigations, dateRange],
  )

  const filtered = useMemo(() => {
    const rows = filterPlatformReservations(scopedReservations, filters, investigations)
    return sortPlatformReservations(rows, filters.sortKey, investigations)
  }, [scopedReservations, filters, investigations])

  const { rows: pageRows, page: safePage, pageCount, total } = paginatePlatformRows(filtered, page, pageSize)

  const hasFilters = Object.values(filters).some((value) => Boolean(value))

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const exportCsv = () => {
    if (!filtered.length) {
      toast.message('Nothing to export', { description: 'Adjust filters or wait for records to load.' })
      return
    }
    const csv = buildPlatformReservationsCsv(filtered, investigations)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'platform-reservations-report.csv'
    link.click()
    URL.revokeObjectURL(url)
    toast.success('CSV export downloaded (mock)')
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <PageLoadingState label="Loading platform reservations…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load reservations" description={loadState.error} onRetry={retryLoad} />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button variant="outline" leftIcon={<Download className="h-4 w-4" />} onClick={exportCsv}>
            Export CSV
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total reservations" value={kpis.total} tone="primary" />
        <StatCard label={RESERVATION_STATUS.PENDING.label} value={kpis.pending} tone="pending" />
        <StatCard label={RESERVATION_STATUS.CONFIRMED.label} value={kpis.confirmed} tone="info" />
        <StatCard label={RESERVATION_STATUS.READY_FOR_PICKUP.label} value={kpis.readyForPickup} tone="info" />
        <StatCard label={RESERVATION_STATUS.COLLECTED.label} value={kpis.collected} tone="neutral" />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Rejected" value={kpis.rejected} tone="danger" />
        <StatCard label="Expired" value={kpis.expired} tone="neutral" />
        <StatCard label="Cancelled" value={kpis.cancelled} tone="neutral" />
        <StatCard
          label="Avg pharmacy response"
          value={kpis.avgResponseMs != null ? formatDurationMs(kpis.avgResponseMs) : 'Unavailable'}
          icon={Timer}
          tone="info"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Acceptance rate"
          value={kpis.acceptanceRate != null ? `${kpis.acceptanceRate.toFixed(1)}%` : 'Unavailable'}
          tone="primary"
        />
        <StatCard
          label="Expiration rate"
          value={kpis.expirationRate != null ? `${kpis.expirationRate.toFixed(1)}%` : 'Unavailable'}
          tone="pending"
        />
        <StatCard
          label="Pickup completion"
          value={kpis.pickupRate != null ? `${kpis.pickupRate.toFixed(1)}%` : 'Unavailable'}
          tone="primary"
        />
        <StatCard label="Open flagged issues" value={kpis.openFlagged} icon={Flag} tone="pending" />
        <StatCard label="Escalated issues" value={kpis.escalated} icon={AlertTriangle} tone="danger" />
      </section>

      <Card title="Filters">
        <PlatformReservationFilters
          search={filters.search}
          onSearchChange={(value) => updateFilter('search', value)}
          status={filters.status}
          onStatusChange={(value) => updateFilter('status', value)}
          investigationStatus={filters.investigationStatus}
          onInvestigationStatusChange={(value) => updateFilter('investigationStatus', value)}
          priority={filters.priority}
          onPriorityChange={(value) => updateFilter('priority', value)}
          pharmacyId={filters.pharmacyId}
          onPharmacyChange={(value) => updateFilter('pharmacyId', value)}
          city={filters.city}
          onCityChange={(value) => updateFilter('city', value)}
          state={filters.state}
          onStateChange={(value) => updateFilter('state', value)}
          datePreset={filters.datePreset}
          onDatePresetChange={(value) => updateFilter('datePreset', value)}
          customStart={filters.customStart}
          customEnd={filters.customEnd}
          onCustomStartChange={(value) => updateFilter('customStart', value)}
          onCustomEndChange={(value) => updateFilter('customEnd', value)}
          sortKey={filters.sortKey}
          onSortKeyChange={(value) => updateFilter('sortKey', value)}
          pageSize={pageSize}
          onPageSizeChange={(value) => {
            setPageSize(value)
            setPage(1)
          }}
          pharmacyOptions={uniquePharmacyOptions(reservations)}
          cityOptions={uniqueCities(reservations)}
          stateOptions={uniqueStates(reservations)}
          onReset={() => {
            setFilters(defaultFilters)
            setPage(1)
          }}
        />
      </Card>

      <Card title="Reservation directory" padded={false}>
        <div className="hidden lg:block">
          <PlatformReservationTable rows={pageRows} investigations={investigations} hasFilters={hasFilters} />
        </div>
        <div className="p-4 lg:hidden">
          <PlatformReservationMobileList rows={pageRows} investigations={investigations} hasFilters={hasFilters} />
        </div>
        {total > 0 ? (
          <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={pageSize} onPageChange={setPage} />
        ) : null}
      </Card>

      <p className="text-xs text-muted">
        Pending reservations do not hold stock. This module cannot accept, reject, cancel or change reservation lifecycle
        status. Backend authorization is required in production.
      </p>
    </div>
  )
}
