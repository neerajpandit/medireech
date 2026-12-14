import { ClipboardList, Pill, Power, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { StatCard } from '../../../components/ui/StatCard'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { MedicineFilters } from '../components/medicines/MedicineFilters'
import { MedicineMobileList, MedicineTable } from '../components/medicines/MedicineTable'
import { MedicineStatusModal } from '../components/medicines/MedicineStatusModal'
import { useMedicineCatalogue } from '../context/MedicineCatalogueProvider'
import {
  calculateMedicineKpis,
  filterMedicines,
  paginateRows,
  resolveCreatedDateRange,
  sortMedicines,
  uniqueManufacturers,
} from '../utils/medicineQueries'

const defaultFilters = {
  search: '',
  status: '',
  dosageForm: '',
  prescriptionType: '',
  manufacturer: '',
  searchVisibility: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  sortKey: 'createdAt',
  sortDirection: 'desc',
}

export function MedicinesPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Medicine Catalogue'
  const description = route?.handle?.description ?? 'Official central medicine catalogue.'

  const user = useAuth()
  const canManage = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const { loadState, medicines, suggestions, ensureLoaded, retryLoad, setCatalogueStatus } = useMedicineCatalogue()
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [statusTarget, setStatusTarget] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const createdRange = useMemo(
    () => resolveCreatedDateRange(filters.datePreset, filters.customStart, filters.customEnd),
    [filters.datePreset, filters.customStart, filters.customEnd],
  )

  const kpis = useMemo(() => calculateMedicineKpis(medicines, suggestions), [medicines, suggestions])

  const filtered = useMemo(() => {
    const rows = filterMedicines(medicines, filters, createdRange)
    return sortMedicines(rows, filters.sortKey, filters.sortDirection)
  }, [medicines, filters, createdRange])

  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, pageSize)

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
        <PageLoadingState label="Loading catalogue…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load catalogue" description={loadState.error} onRetry={retryLoad} />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          canManage ? (
            <Button to={routePaths.admin.medicineNew}>Add medicine</Button>
          ) : (
            <Button variant="outline" to={routePaths.admin.medicineSuggestions}>
              View suggestions
            </Button>
          )
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total medicines" value={kpis.total} icon={Pill} tone="primary" />
        <StatCard label="Active medicines" value={kpis.active} icon={Sparkles} tone="primary" />
        <StatCard label="Inactive medicines" value={kpis.inactive} icon={Power} tone="pending" />
        <StatCard label="Pending suggestions" value={kpis.pendingSuggestions} icon={ClipboardList} tone="info" />
      </section>

      <Card title="Filters">
        <MedicineFilters
          search={filters.search}
          onSearchChange={(value) => updateFilter('search', value)}
          onClearSearch={() => updateFilter('search', '')}
          status={filters.status}
          onStatusChange={(value) => updateFilter('status', value)}
          dosageForm={filters.dosageForm}
          onDosageFormChange={(value) => updateFilter('dosageForm', value)}
          prescriptionType={filters.prescriptionType}
          onPrescriptionTypeChange={(value) => updateFilter('prescriptionType', value)}
          manufacturer={filters.manufacturer}
          onManufacturerChange={(value) => updateFilter('manufacturer', value)}
          searchVisibility={filters.searchVisibility}
          onSearchVisibilityChange={(value) => updateFilter('searchVisibility', value)}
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
          manufacturerOptions={uniqueManufacturers(medicines)}
          onReset={() => {
            setFilters(defaultFilters)
            setPage(1)
          }}
        />
      </Card>

      <Card title="Catalogue directory" padded={false}>
        <div className="hidden lg:block">
          <MedicineTable
            rows={pageRows}
            hasFilters={hasFilters}
            canManage={canManage}
            onToggleStatus={setStatusTarget}
          />
        </div>
        <div className="p-4 lg:hidden">
          <MedicineMobileList
            rows={pageRows}
            hasFilters={hasFilters}
            canManage={canManage}
            onToggleStatus={setStatusTarget}
          />
        </div>
        {total > 0 ? (
          <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={pageSize} onPageChange={setPage} />
        ) : null}
      </Card>

      {canManage ? (
        <MedicineStatusModal
          open={Boolean(statusTarget)}
          medicine={statusTarget}
          onClose={() => setStatusTarget(null)}
          onConfirm={() => {
            if (!statusTarget) return
            const next = statusTarget.catalogueStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
            setCatalogueStatus(statusTarget.id, next, adminName)
            setStatusTarget(null)
          }}
        />
      ) : null}
    </div>
  )
}
