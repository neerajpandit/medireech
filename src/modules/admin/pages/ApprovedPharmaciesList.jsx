import { BadgeCheck, Clock, Power, UserCog, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { StatCard } from '../../../components/ui/StatCard'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { ApprovedPharmaciesFilterBar } from '../components/approved/ApprovedPharmaciesFilterBar'
import { ApprovedPharmaciesListSkeleton } from '../components/approved/ApprovedPharmaciesListSkeleton'
import { ApprovedPharmaciesMobileList } from '../components/approved/ApprovedPharmaciesMobileList'
import { ApprovedPharmaciesTable } from '../components/approved/ApprovedPharmaciesTable'
import { DeactivateAccountModal } from '../components/approved/DeactivateAccountModal'
import { PharmacyMoreActionsModal } from '../components/approved/PharmacyMoreActionsModal'
import { SuspendPharmacyModal } from '../components/approved/SuspendPharmacyModal'
import { useApprovedPharmacies } from '../context/ApprovedPharmaciesProvider'
import {
  calculateApprovedPharmacyKpis,
  filterApprovedPharmacies,
  paginateApprovedPharmacies,
  resolveApprovalDateRange,
  sortApprovedPharmacies,
  uniquePharmacyCities,
  uniquePharmacyStates,
} from '../utils/approvedPharmacyQueries'

const PAGE_SIZE = 8

const defaultFilters = {
  search: '',
  accountFilter: '',
  operatingFilter: '',
  city: '',
  state: '',
  approvalPreset: '',
  customStart: '',
  customEnd: '',
  sortKey: 'approvedAt',
  sortDirection: 'desc',
}

export function ApprovedPharmaciesList() {
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Approved Pharmacies'
  const description =
<<<<<<< HEAD
    route?.handle?.description ?? 'Manage verified pharmacies registered on the MediReech platform.'
=======
    route?.handle?.description ?? 'Manage verified pharmacies registered on the MediReach platform.'
>>>>>>> origin/feature/frontend-integration

  const { loadState, pharmacies, ensureLoaded, reload, activateAccount, deactivateAccount, suspendPharmacy } =
    useApprovedPharmacies()

  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)
  const [moreTarget, setMoreTarget] = useState(null)
  const [activateTarget, setActivateTarget] = useState(null)
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const [suspendTarget, setSuspendTarget] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const approvalRange = useMemo(
    () => resolveApprovalDateRange(filters.approvalPreset, filters.customStart, filters.customEnd),
    [filters.approvalPreset, filters.customStart, filters.customEnd],
  )

  const kpis = useMemo(() => calculateApprovedPharmacyKpis(pharmacies), [pharmacies])
  const cityOptions = useMemo(() => uniquePharmacyCities(pharmacies), [pharmacies])
  const stateOptions = useMemo(() => uniquePharmacyStates(pharmacies), [pharmacies])

  const filtered = useMemo(() => {
    const rows = filterApprovedPharmacies(pharmacies, filters, approvalRange)
    return sortApprovedPharmacies(rows, filters.sortKey, filters.sortDirection)
  }, [pharmacies, filters, approvalRange])

  const { rows: pageRows, page: safePage, pageCount } = paginateApprovedPharmacies(filtered, page, PAGE_SIZE)

  const hasFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'sortKey' || key === 'sortDirection') return false
    return Boolean(value)
  })

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const resetFilters = () => {
    setFilters(defaultFilters)
    setPage(1)
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <ApprovedPharmaciesListSkeleton />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <ErrorState title="Could not load pharmacies" description={loadState.error} onRetry={reload} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total approved" value={kpis.totalApproved} icon={BadgeCheck} tone="primary" />
        <StatCard label="Active accounts" value={kpis.activeAccounts} icon={Users} tone="primary" />
        <StatCard label="Inactive accounts" value={kpis.inactiveAccounts} icon={Power} tone="neutral" />
        <StatCard label="Pending owner setup" value={kpis.pendingOwnerSetup} icon={UserCog} tone="pending" />
        <StatCard label="Recently approved" value={kpis.recentlyApproved} icon={Clock} tone="info" />
      </section>

      <Card title="Filters" description="Search and narrow the approved pharmacy directory.">
        <ApprovedPharmaciesFilterBar
          search={filters.search}
          onSearchChange={(value) => updateFilter('search', value)}
          accountFilter={filters.accountFilter}
          onAccountFilterChange={(value) => updateFilter('accountFilter', value)}
          operatingFilter={filters.operatingFilter}
          onOperatingFilterChange={(value) => updateFilter('operatingFilter', value)}
          city={filters.city}
          onCityChange={(value) => updateFilter('city', value)}
          state={filters.state}
          onStateChange={(value) => updateFilter('state', value)}
          approvalPreset={filters.approvalPreset}
          onApprovalPresetChange={(value) => updateFilter('approvalPreset', value)}
          customStart={filters.customStart}
          customEnd={filters.customEnd}
          onCustomStartChange={(value) => updateFilter('customStart', value)}
          onCustomEndChange={(value) => updateFilter('customEnd', value)}
          sortKey={filters.sortKey}
          onSortKeyChange={(value) => updateFilter('sortKey', value)}
          sortDirection={filters.sortDirection}
          onSortDirectionChange={(value) => updateFilter('sortDirection', value)}
          cityOptions={cityOptions}
          stateOptions={stateOptions}
          onReset={resetFilters}
        />
      </Card>

      <Card title="Pharmacy directory" description={`${filtered.length} matching pharmacy(ies)`} padded={false}>
        <div className="hidden lg:block">
          <ApprovedPharmaciesTable
            rows={pageRows}
            hasFilters={hasFilters}
            isSuperAdmin={isSuperAdmin}
            onMoreActions={setMoreTarget}
          />
        </div>
        <div className="p-4 lg:hidden">
          <ApprovedPharmaciesMobileList
            rows={pageRows}
            hasFilters={hasFilters}
            isSuperAdmin={isSuperAdmin}
            onMoreActions={setMoreTarget}
          />
        </div>
        {filtered.length > PAGE_SIZE ? (
          <div className="border-t border-line px-5 py-4">
            <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} />
          </div>
        ) : null}
      </Card>

      {isSuperAdmin ? (
        <>
          <PharmacyMoreActionsModal
            open={Boolean(moreTarget)}
            pharmacy={moreTarget}
            onClose={() => setMoreTarget(null)}
            onActivate={setActivateTarget}
            onDeactivate={setDeactivateTarget}
            onSuspend={setSuspendTarget}
          />
          <ConfirmDialog
            open={Boolean(activateTarget)}
            title="Activate platform account"
            description={
              activateTarget
                ? `Restore platform access for ${activateTarget.pharmacy.name} without changing verification status.`
                : undefined
            }
            confirmLabel="Activate account"
            onClose={() => setActivateTarget(null)}
            onConfirm={() => {
              if (activateTarget) activateAccount(activateTarget.id, adminName)
              setActivateTarget(null)
            }}
          />
          <DeactivateAccountModal
            open={Boolean(deactivateTarget)}
            pharmacy={deactivateTarget}
            onClose={() => setDeactivateTarget(null)}
            onSubmit={(reason) => {
              if (deactivateTarget) deactivateAccount(deactivateTarget.id, reason, adminName)
            }}
          />
          <SuspendPharmacyModal
            open={Boolean(suspendTarget)}
            pharmacy={suspendTarget}
            onClose={() => setSuspendTarget(null)}
            onSubmit={(reason) => {
              if (suspendTarget) suspendPharmacy(suspendTarget.id, reason, adminName)
            }}
          />
        </>
      ) : null}
    </div>
  )
}
