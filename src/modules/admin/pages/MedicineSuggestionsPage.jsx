import { CheckCircle2, Clock, HelpCircle, Inbox, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { Input } from '../../../components/ui/Input'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { SUGGESTION_STATUS_LABELS } from '../../../constants/medicines'
import { SuggestionMobileList, SuggestionTable } from '../components/medicines/SuggestionTable'
import { useMedicineCatalogue } from '../context/MedicineCatalogueProvider'
import {
  calculateSuggestionKpis,
  filterSuggestions,
  paginateRows,
  resolveSubmissionDateRange,
  sortSuggestions,
  uniquePharmacyFilterOptions,
} from '../utils/medicineSuggestionQueries'

export function MedicineSuggestionsPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Medicine Suggestions'
  const description = route?.handle?.description ?? 'Review pharmacy catalogue suggestions.'

  const { loadState, suggestions, ensureLoaded, retryLoad } = useMedicineCatalogue()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [pharmacyId, setPharmacyId] = useState('')
  const [datePreset, setDatePreset] = useState('')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [sortDirection, setSortDirection] = useState('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const dateRange = useMemo(
    () => resolveSubmissionDateRange(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd],
  )

  const kpis = useMemo(() => calculateSuggestionKpis(suggestions), [suggestions])

  const filtered = useMemo(() => {
    const rows = filterSuggestions(suggestions, { search, status, pharmacyId }, dateRange)
    return sortSuggestions(rows, sortDirection)
  }, [suggestions, search, status, pharmacyId, dateRange, sortDirection])

  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, pageSize)
  const hasFilters = Boolean(search || status || pharmacyId || datePreset)

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <PageLoadingState label="Loading suggestions…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load suggestions" description={loadState.error} onRetry={retryLoad} />
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total suggestions" value={kpis.total} icon={Inbox} tone="primary" />
        <StatCard label="Pending review" value={kpis.pending} icon={Clock} tone="info" />
        <StatCard label="Action required" value={kpis.actionRequired} icon={HelpCircle} tone="pending" />
        <StatCard label="Approved" value={kpis.approved} icon={CheckCircle2} tone="primary" />
        <StatCard label="Rejected" value={kpis.rejected} icon={XCircle} tone="danger" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <SearchInput
              label="Search"
              placeholder="Suggestion ID, medicine, brand, generic or pharmacy"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
            />
          </div>
          <Select
            label="Status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            options={[
              { value: '', label: 'All statuses' },
              ...Object.entries(SUGGESTION_STATUS_LABELS).map(([value, label]) => ({ value, label })),
            ]}
          />
          <Select
            label="Pharmacy"
            value={pharmacyId}
            onChange={(event) => {
              setPharmacyId(event.target.value)
              setPage(1)
            }}
            options={[{ value: '', label: 'All pharmacies' }, ...uniquePharmacyFilterOptions(suggestions)]}
          />
          <Select
            label="Submission date"
            value={datePreset}
            onChange={(event) => setDatePreset(event.target.value)}
            options={[
              { value: '', label: 'Any date' },
              { value: 'last7', label: 'Last 7 days' },
              { value: 'last30', label: 'Last 30 days' },
              { value: 'custom', label: 'Custom range' },
            ]}
          />
          {datePreset === 'custom' ? (
            <>
              <Input label="From" type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} />
              <Input label="To" type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} />
            </>
          ) : null}
          <Select
            label="Sort"
            value={sortDirection}
            onChange={(event) => setSortDirection(event.target.value)}
            options={[
              { value: 'desc', label: 'Newest first' },
              { value: 'asc', label: 'Oldest first' },
            ]}
          />
          <Select
            label="Page size"
            value={String(pageSize)}
            onChange={(event) => {
              setPageSize(Number(event.target.value))
              setPage(1)
            }}
            options={[
              { value: '8', label: '8 per page' },
              { value: '12', label: '12 per page' },
            ]}
          />
        </div>
      </Card>

      <Card title="Suggestion queue" padded={false}>
        <div className="hidden lg:block">
          <SuggestionTable rows={pageRows} hasFilters={hasFilters} />
        </div>
        <div className="p-4 lg:hidden">
          <SuggestionMobileList rows={pageRows} hasFilters={hasFilters} />
        </div>
        {total > 0 ? (
          <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={pageSize} onPageChange={setPage} />
        ) : null}
      </Card>
    </div>
  )
}
