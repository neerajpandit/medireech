import { MapPin, MapPinned, Power, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { Badge } from '../../../components/ui/Badge'
import { SERVICE_AREA_STATUS } from '../../../constants/serviceAreas'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { useServiceAreas } from '../context/ServiceAreasProvider'
import { paginateRows } from '../utils/supportTicketQueries'

function calculateServiceAreaKpis(areas) {
  return {
    total: areas.length,
    active: areas.filter((a) => a.status === SERVICE_AREA_STATUS.ACTIVE).length,
    inactive: areas.filter((a) => a.status === SERVICE_AREA_STATUS.INACTIVE).length,
    pinCodes: areas.reduce((sum, a) => sum + (a.pinCodes?.length ?? 0), 0),
    searchEnabled: areas.filter((a) => a.customerSearchEnabled).length,
  }
}

function filterServiceAreas(areas, { search, status, state, city }) {
  const q = search.trim().toLowerCase()
  return areas.filter((area) => {
    if (status && area.status !== status) return false
    if (state && area.state !== state) return false
    if (city && area.city !== city) return false
    if (!q) return true
    const haystack = [area.id, area.name, area.district, area.city, area.state, ...(area.pinCodes ?? [])].join(' ').toLowerCase()
    return haystack.includes(q)
  })
}

export function ServiceAreasPage() {
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const { loadState, areas, ensureLoaded } = useServiceAreas()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const kpis = useMemo(() => calculateServiceAreaKpis(areas), [areas])
  const stateOptions = useMemo(() => [...new Set(areas.map((a) => a.state))].sort(), [areas])
  const cityOptions = useMemo(() => [...new Set(areas.map((a) => a.city))].sort(), [areas])

  const filtered = useMemo(() => filterServiceAreas(areas, { search, status, state, city }), [areas, search, status, state, city])
  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, pageSize)
  const hasFilters = Boolean(search || status || state || city)

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Service Areas'} description={route?.handle?.description} />
        <PageLoadingState label="Loading service areas…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load service areas" description={loadState.error} onRetry={ensureLoaded} />
  }

  const columns = [
    { key: 'id', header: 'Area ID', render: (row) => <span className="font-medium">{row.id}</span> },
    { key: 'name', header: 'Name' },
    { key: 'city', header: 'City' },
    { key: 'state', header: 'State' },
    {
      key: 'pins',
      header: 'PIN codes',
      render: (row) => row.pinCodes?.length ?? 0,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === SERVICE_AREA_STATUS.ACTIVE ? 'success' : 'neutral'}>{row.status}</Badge>
      ),
    },
    {
      key: 'flags',
      header: 'Capabilities',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.customerSearchEnabled ? <Badge tone="info">Search</Badge> : null}
          {row.pharmacyOnboardingAllowed ? <Badge tone="primary">Onboarding</Badge> : null}
        </div>
      ),
    },
    { key: 'updated', header: 'Updated', render: (row) => formatDateTime(row.updatedAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button size="sm" variant="outline" to={routePaths.admin.serviceAreaDetail(row.id)}>
          View
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Service Areas'}
        description={route?.handle?.description ?? 'Geographic coverage and PIN code assignments.'}
        actions={
          isSuperAdmin ? (
            <Button to={routePaths.admin.serviceAreaNew}>Create service area</Button>
          ) : null
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total areas" value={kpis.total} icon={MapPinned} tone="primary" />
        <StatCard label="Active" value={kpis.active} icon={Power} tone="success" />
        <StatCard label="Inactive" value={kpis.inactive} tone="neutral" />
        <StatCard label="PIN codes mapped" value={kpis.pinCodes} icon={MapPin} tone="info" />
        <StatCard label="Customer search enabled" value={kpis.searchEnabled} icon={Search} tone="primary" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 lg:grid-cols-3">
          <SearchInput label="Search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Name, ID, city, state, PIN" />
          <Select
            label="Status"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            options={[
              { value: '', label: 'All statuses' },
              { value: SERVICE_AREA_STATUS.ACTIVE, label: 'Active' },
              { value: SERVICE_AREA_STATUS.INACTIVE, label: 'Inactive' },
            ]}
          />
          <Select
            label="State"
            value={state}
            onChange={(e) => { setState(e.target.value); setPage(1) }}
            options={[{ value: '', label: 'All states' }, ...stateOptions.map((value) => ({ value, label: value }))]}
          />
          <Select
            label="City"
            value={city}
            onChange={(e) => { setCity(e.target.value); setPage(1) }}
            options={[{ value: '', label: 'All cities' }, ...cityOptions.map((value) => ({ value, label: value }))]}
          />
          <Select
            label="Page size"
            value={String(pageSize)}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
            options={[
              { value: '8', label: '8 per page' },
              { value: '12', label: '12 per page' },
            ]}
          />
        </div>
      </Card>

      <Card title="Service area directory" padded={false}>
        <DataTable
          columns={columns}
          rows={pageRows}
          getRowKey={(row) => row.id}
          emptyTitle={hasFilters ? 'No matching areas' : 'No service areas'}
          emptyDescription="Create a service area to define PIN coverage."
        />
        {total > 0 ? (
          <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={pageSize} onPageChange={setPage} />
        ) : null}
      </Card>
    </div>
  )
}
