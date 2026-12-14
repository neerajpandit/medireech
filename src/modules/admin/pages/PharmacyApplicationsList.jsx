import { ClipboardList, FileWarning, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches, useNavigate } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { StatCard } from '../../../components/ui/StatCard'
import { routePaths } from '../../../routes/routePaths'
import { ApplicationsFilterBar } from '../components/applications/ApplicationsFilterBar'
import { ApplicationsListSkeleton } from '../components/applications/ApplicationsListSkeleton'
import { ApplicationsMobileList } from '../components/applications/ApplicationsMobileList'
import { ApplicationsTable } from '../components/applications/ApplicationsTable'
import { useApplications } from '../context/ApplicationsProvider'
import {
  calculateApplicationKpis,
  filterApplications,
  paginateApplications,
  resolveApplicationDateRange,
  sortApplications,
  uniqueCities,
  uniqueStates,
} from '../utils/applicationQueries'

const PAGE_SIZE = 8

const defaultFilters = {
  search: '',
  status: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  city: '',
  state: '',
  docCompletion: '',
  sortKey: 'submittedAt',
  sortDirection: 'desc',
}

export function PharmacyApplicationsList() {
  const matches = useMatches()
  const navigate = useNavigate()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Pharmacy Applications'
  const description =
    route?.handle?.description ?? 'Review pharmacy registration applications and verify submitted documents.'

  const { loadState, applications, ensureLoaded } = useApplications()
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const dateRange = useMemo(
    () => resolveApplicationDateRange(filters.datePreset, filters.customStart, filters.customEnd),
    [filters.datePreset, filters.customStart, filters.customEnd],
  )

  const kpis = useMemo(() => calculateApplicationKpis(applications), [applications])
  const cityOptions = useMemo(() => uniqueCities(applications), [applications])
  const stateOptions = useMemo(() => uniqueStates(applications), [applications])

  const filtered = useMemo(() => {
    const rows = filterApplications(applications, filters, dateRange)
    return sortApplications(rows, filters.sortKey, filters.sortDirection)
  }, [applications, filters, dateRange])

  const { rows: pageRows, page: safePage, pageCount } = paginateApplications(filtered, page, PAGE_SIZE)

  const hasFilters =
    Boolean(filters.search) ||
    Boolean(filters.status) ||
    Boolean(filters.datePreset) ||
    Boolean(filters.city) ||
    Boolean(filters.state) ||
    Boolean(filters.docCompletion)

  const resetFilters = () => {
    setFilters(defaultFilters)
    setPage(1)
  }

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const reviewApplication = (row) => {
    navigate(routePaths.admin.pharmacyApplicationDetail(row.id))
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <ApplicationsListSkeleton />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <ErrorState title="Could not load applications" description={loadState.error} onRetry={ensureLoaded} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total applications" value={kpis.total} icon={ClipboardList} tone="neutral" />
        <StatCard label="Pending review" value={kpis.pending} icon={Clock} tone="pending" />
        <StatCard label="Action required" value={kpis.actionRequired} icon={FileWarning} tone="pending" />
        <StatCard label="Approved" value={kpis.approved} icon={CheckCircle2} tone="primary" />
        <StatCard label="Rejected" value={kpis.rejected} icon={XCircle} tone="danger" />
      </section>

      <Card title="Filters" description="Search and narrow the application queue.">
        <ApplicationsFilterBar
          search={filters.search}
          onSearchChange={(value) => updateFilter('search', value)}
          status={filters.status}
          onStatusChange={(value) => updateFilter('status', value)}
          datePreset={filters.datePreset}
          onDatePresetChange={(value) => updateFilter('datePreset', value)}
          customStart={filters.customStart}
          customEnd={filters.customEnd}
          onCustomStartChange={(value) => updateFilter('customStart', value)}
          onCustomEndChange={(value) => updateFilter('customEnd', value)}
          city={filters.city}
          onCityChange={(value) => updateFilter('city', value)}
          state={filters.state}
          onStateChange={(value) => updateFilter('state', value)}
          docCompletion={filters.docCompletion}
          onDocCompletionChange={(value) => updateFilter('docCompletion', value)}
          sortKey={filters.sortKey}
          onSortKeyChange={(value) => updateFilter('sortKey', value)}
          sortDirection={filters.sortDirection}
          onSortDirectionChange={(value) => updateFilter('sortDirection', value)}
          cityOptions={cityOptions}
          stateOptions={stateOptions}
          onReset={resetFilters}
        />
      </Card>

      <Card title="Applications" description={`${filtered.length} matching application(s)`} padded={false}>
        <div className="hidden lg:block">
          <ApplicationsTable rows={pageRows} hasFilters={hasFilters} onReview={reviewApplication} />
        </div>
        <div className="p-4 lg:hidden">
          <ApplicationsMobileList rows={pageRows} hasFilters={hasFilters} onReview={reviewApplication} />
        </div>
        {filtered.length > PAGE_SIZE ? (
          <div className="border-t border-line px-5 py-4">
            <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} />
          </div>
        ) : null}
      </Card>
    </div>
  )
}
