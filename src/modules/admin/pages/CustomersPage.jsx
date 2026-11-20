import { UserCheck, UserMinus, Users, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { StatCard } from '../../../components/ui/StatCard'
import { CustomerFilters } from '../components/customers/CustomerFilters'
import { CustomerMobileList, CustomerTable } from '../components/customers/CustomerTable'
import { useCustomers } from '../context/CustomersProvider'
import {
  calculateCustomerKpis,
  filterCustomers,
  paginateCustomers,
  resolveRegistrationDateRange,
  sortCustomers,
  uniqueCustomerCities,
  uniqueCustomerStates,
} from '../utils/customerQueries'

const defaultFilters = {
  search: '',
  status: '',
  city: '',
  state: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  sortKey: 'registeredAt',
  sortDirection: 'desc',
}

export function CustomersPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Customers'
  const description = route?.handle?.description ?? 'Customer accounts on the platform.'

  const { loadState, customers, ensureLoaded } = useCustomers()
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const registrationRange = useMemo(
    () => resolveRegistrationDateRange(filters.datePreset, filters.customStart, filters.customEnd),
    [filters.datePreset, filters.customStart, filters.customEnd],
  )

  const kpis = useMemo(() => calculateCustomerKpis(customers), [customers])

  const filtered = useMemo(() => {
    const rows = filterCustomers(customers, filters, registrationRange)
    return sortCustomers(rows, filters.sortKey, filters.sortDirection)
  }, [customers, filters, registrationRange])

  const { rows: pageRows, page: safePage, pageCount, total } = paginateCustomers(filtered, page, pageSize)

  const hasFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'sortKey' || key === 'sortDirection') return false
    return Boolean(value)
  })

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <PageLoadingState label="Loading customers…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load customers" description={loadState.error} onRetry={ensureLoaded} />
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total customers" value={kpis.total} icon={Users} tone="primary" />
        <StatCard label="Active customers" value={kpis.active} icon={UserCheck} tone="primary" />
        <StatCard label="Restricted accounts" value={kpis.restricted} icon={UserMinus} tone="pending" />
        <StatCard label="New this month" value={kpis.newThisMonth} icon={UserPlus} tone="info" />
      </section>

      <Card title="Filters">
        <CustomerFilters
          search={filters.search}
          onSearchChange={(value) => updateFilter('search', value)}
          status={filters.status}
          onStatusChange={(value) => updateFilter('status', value)}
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
          sortDirection={filters.sortDirection}
          onSortDirectionChange={(value) => updateFilter('sortDirection', value)}
          pageSize={pageSize}
          onPageSizeChange={(value) => {
            setPageSize(value)
            setPage(1)
          }}
          cityOptions={uniqueCustomerCities(customers)}
          stateOptions={uniqueCustomerStates(customers)}
          onReset={() => {
            setFilters(defaultFilters)
            setPage(1)
          }}
        />
      </Card>

      <Card title="Customer directory" padded={false}>
        <div className="hidden lg:block">
          <CustomerTable rows={pageRows} hasFilters={hasFilters} />
        </div>
        <div className="p-4 lg:hidden">
          <CustomerMobileList rows={pageRows} hasFilters={hasFilters} />
        </div>
        {total > 0 ? (
          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={total}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        ) : null}
      </Card>
    </div>
  )
}
