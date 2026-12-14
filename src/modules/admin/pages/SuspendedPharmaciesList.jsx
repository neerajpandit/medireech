import { AlertTriangle, ClipboardList, Clock, FileWarning, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches, useNavigate } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { SUSPENSION_REASON_CATEGORIES } from '../../../constants/suspension'
import { routePaths } from '../../../routes/routePaths'
import { SuspensionReviewStatusBadge } from '../components/suspended/ReactivationStatusBadge'
import { useApprovedPharmacies } from '../context/ApprovedPharmaciesProvider'
import { categoryLabel } from '../utils/suspendedPharmacyQueries'
import {
  buildSuspendedRows,
  calculateSuspendedKpis,
  filterSuspendedRows,
  paginateSuspendedRows,
  resolveSuspensionDateRange,
  sortSuspendedRows,
  uniqueSuspendedCities,
  uniqueSuspendedStates,
} from '../utils/suspendedPharmacyQueries'

const PAGE_SIZE = 8

const defaultFilters = {
  search: '',
  reviewFilter: '',
  reasonCategory: '',
  city: '',
  state: '',
  initiationType: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  sortKey: 'suspensionDate',
  sortDirection: 'desc',
}

export function SuspendedPharmaciesList() {
  const matches = useMatches()
  const navigate = useNavigate()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Suspended Pharmacies'
  const description =
    route?.handle?.description ??
    'Review suspended pharmacies, investigate compliance issues and manage reactivation requests.'

  const {
    loadState,
    pharmacies,
    suspendedEnrichments,
    reactivationRequests,
    suspensionHistory,
    ensureLoaded,
    reload,
  } = useApprovedPharmacies()
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const rows = useMemo(
    () => buildSuspendedRows(pharmacies, suspendedEnrichments, reactivationRequests),
    [pharmacies, suspendedEnrichments, reactivationRequests],
  )

  const kpis = useMemo(
    () => calculateSuspendedKpis(pharmacies, suspendedEnrichments, reactivationRequests, suspensionHistory),
    [pharmacies, suspendedEnrichments, reactivationRequests, suspensionHistory],
  )

  const suspensionRange = useMemo(
    () => resolveSuspensionDateRange(filters.datePreset, filters.customStart, filters.customEnd),
    [filters.datePreset, filters.customStart, filters.customEnd],
  )

  const filtered = useMemo(() => {
    const list = filterSuspendedRows(rows, filters, suspensionRange)
    return sortSuspendedRows(list, filters.sortKey, filters.sortDirection)
  }, [rows, filters, suspensionRange])

  const { rows: pageRows, page: safePage, pageCount } = paginateSuspendedRows(filtered, page, PAGE_SIZE)

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <PageLoadingState label="Loading suspended pharmacies…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <ErrorState title="Could not load data" description={loadState.error} onRetry={reload} />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total suspended" value={kpis.totalSuspended} icon={AlertTriangle} tone="danger" />
        <StatCard label="Suspended this month" value={kpis.suspendedThisMonth} icon={Clock} tone="pending" />
        <StatCard label="Pending review" value={kpis.pendingReview} icon={ClipboardList} tone="pending" />
        <StatCard label="Reactivation requests" value={kpis.reactivationRequests} icon={FileWarning} tone="info" />
        <StatCard label="Previously reactivated" value={kpis.previouslyReactivated} icon={RotateCcw} tone="primary" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <SearchInput
              label="Search"
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
              placeholder="Pharmacy, registration ID, owner, email, mobile, city"
            />
          </div>
          <Select
            label="Review status"
            value={filters.reviewFilter}
            onChange={(event) => updateFilter('reviewFilter', event.target.value)}
            options={[
              { value: '', label: 'All suspended' },
              { value: 'pending', label: 'Pending review' },
              { value: 'under_review', label: 'Under review' },
              { value: 'action_required', label: 'Action required' },
              { value: 'reactivation_requested', label: 'Reactivation requested' },
            ]}
          />
          <Select
            label="Suspension reason"
            value={filters.reasonCategory}
            onChange={(event) => updateFilter('reasonCategory', event.target.value)}
            options={[
              { value: '', label: 'Any reason' },
              ...SUSPENSION_REASON_CATEGORIES.map((item) => item),
            ]}
          />
          <Select
            label="Initiation type"
            value={filters.initiationType}
            onChange={(event) => updateFilter('initiationType', event.target.value)}
            options={[
              { value: '', label: 'Any initiation' },
              { value: 'PHARMACY_INITIATED', label: 'Pharmacy initiated' },
              { value: 'ADMIN_INITIATED', label: 'Admin initiated' },
            ]}
          />
          <Select
            label="Suspension date"
            value={filters.datePreset}
            onChange={(event) => updateFilter('datePreset', event.target.value)}
            options={[
              { value: '', label: 'Any date' },
              { value: 'thisMonth', label: 'This month' },
              { value: 'last30', label: 'Last 30 days' },
              { value: 'custom', label: 'Custom range' },
            ]}
          />
          <Select
            label="City"
            value={filters.city}
            onChange={(event) => updateFilter('city', event.target.value)}
            options={[
              { value: '', label: 'All cities' },
              ...uniqueSuspendedCities(rows).map((value) => ({ value, label: value })),
            ]}
          />
          <Select
            label="State"
            value={filters.state}
            onChange={(event) => updateFilter('state', event.target.value)}
            options={[
              { value: '', label: 'All states' },
              ...uniqueSuspendedStates(rows).map((value) => ({ value, label: value })),
            ]}
          />
          <Button variant="outline" onClick={() => setFilters(defaultFilters)}>
            Reset filters
          </Button>
        </div>
      </Card>

      <Card title="Suspended pharmacies" padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                {['Pharmacy', 'Registration ID', 'Owner', 'Location', 'Suspended', 'Reason', 'Initiated by', 'Review', 'Actions'].map(
                  (header) => (
                    <th key={header} className="px-5 py-3 font-medium">
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {pageRows.map(({ pharmacy, enrichment }) => (
                <tr key={pharmacy.id} className="border-b border-line">
                  <td className="px-5 py-3 font-medium">{pharmacy.pharmacy.name}</td>
                  <td className="px-5 py-3">{pharmacy.registrationId}</td>
                  <td className="px-5 py-3">{pharmacy.owner.fullName}</td>
                  <td className="px-5 py-3">
                    {pharmacy.address.city}, {pharmacy.address.state}
                  </td>
                  <td className="px-5 py-3">{enrichment?.effectiveDate?.slice(0, 10) ?? '—'}</td>
                  <td className="px-5 py-3">{categoryLabel(enrichment?.suspensionCategory)}</td>
                  <td className="px-5 py-3">{enrichment?.suspendedBy ?? '—'}</td>
                  <td className="px-5 py-3">
                    <SuspensionReviewStatusBadge status={enrichment?.review?.status ?? 'PENDING_REVIEW'} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" to={routePaths.admin.suspendedPharmacyDetail(pharmacy.id)}>
                        View details
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          navigate(
                            routePaths.admin.suspendedPharmacyReview(
                              pharmacy.id,
                              enrichment?.review?.id ?? 'review',
                            ),
                          )
                        }
                      >
                        Review case
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
