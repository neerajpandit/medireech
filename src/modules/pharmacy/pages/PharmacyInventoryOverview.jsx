import { Package, Boxes, AlertTriangle, PackageX, CalendarClock } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { Skeleton } from '../../../components/ui/Skeleton'
import { StatCard } from '../../../components/ui/StatCard'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { InventoryAlertList } from '../components/inventory/InventoryAlertList'
import { InventoryFilters } from '../components/inventory/InventoryFilters'
import { InventoryMobileList } from '../components/inventory/InventoryMobileList'
import { InventoryRowDrawer } from '../components/inventory/InventoryRowDrawer'
import { InventorySettingsModal } from '../components/inventory/InventorySettingsModal'
import { InventoryTable } from '../components/inventory/InventoryTable'
import { useInventory } from '../context/InventoryProvider'
import { canEditInventorySettings } from '../utils/inventoryPermissions'
import {
  buildExpiredBatchAlerts,
  buildExpiringSoonAlerts,
  buildInventoryKpis,
  buildLowStockAlerts,
} from '../utils/inventoryCalculations'
import {
  buildMedicineRows,
  collectInventoryFilterOptions,
  filterInventoryRows,
  paginateInventoryRows,
  sortInventoryRows,
} from '../utils/inventoryQueries'

const PAGE_SIZE = 8

export function PharmacyInventoryOverview() {
  const user = useAuth()
  const { loadState, medicines, batches, ensureLoaded, retryLoad, updateInventorySettings } = useInventory()
  const {
    ensureLoaded: ensureCatalogueLoaded,
    medicines: catalogueMedicines,
    categories,
    loadState: catalogueLoadState,
  } = useMedicineCatalogue()

  const [searchQuery, setSearchQuery] = useState('')
  const [stockStatus, setStockStatus] = useState('')
  const [expiryStatus, setExpiryStatus] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [childCategoryId, setChildCategoryId] = useState('')
  const [dosageForm, setDosageForm] = useState('')
  const [manufacturer, setManufacturer] = useState('')
  const [sortKey, setSortKey] = useState('name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [settingsMedicine, setSettingsMedicine] = useState(null)
  const [settingsError, setSettingsError] = useState('')
  const [drawerRow, setDrawerRow] = useState(null)

  const editPermission = canEditInventorySettings(user)

  useEffect(() => {
    ensureLoaded()
    ensureCatalogueLoaded()
  }, [ensureLoaded, ensureCatalogueLoaded])

  const kpis = useMemo(() => buildInventoryKpis(medicines, batches), [medicines, batches])
  const alerts = useMemo(
    () => ({
      lowStock: buildLowStockAlerts(medicines, batches),
      expiringSoon: buildExpiringSoonAlerts(medicines, batches),
      expired: buildExpiredBatchAlerts(medicines, batches),
    }),
    [medicines, batches],
  )

  const allRows = useMemo(
    () =>
      buildMedicineRows(medicines, batches, {
        catalogueMedicines,
        categories,
      }),
    [medicines, batches, catalogueMedicines, categories],
  )

  const filterOptions = useMemo(
    () => collectInventoryFilterOptions(allRows, categories),
    [allRows, categories],
  )

  const hasActiveFilters =
    searchQuery ||
    stockStatus ||
    expiryStatus ||
    categoryId ||
    childCategoryId ||
    dosageForm ||
    manufacturer

  const filtered = useMemo(() => {
    const narrowed = filterInventoryRows(
      allRows,
      {
        searchQuery,
        stockStatus,
        expiryStatus,
        categoryId,
        childCategoryId,
        dosageForm,
        manufacturer,
      },
      categories,
    )
    return sortInventoryRows(narrowed, sortKey, sortDirection)
  }, [
    allRows,
    searchQuery,
    stockStatus,
    expiryStatus,
    categoryId,
    childCategoryId,
    dosageForm,
    manufacturer,
    sortKey,
    sortDirection,
    categories,
  ])

  const { rows: pageRows, page: safePage, pageCount } = paginateInventoryRows(filtered, page, PAGE_SIZE)

  const emptyTitle = hasActiveFilters ? 'No matching medicines' : 'No medicines in inventory'
  const emptyDescription = hasActiveFilters
    ? 'Try clearing filters or adding a medicine from the catalogue.'
    : 'Add your first medicine to start tracking batches and stock.'

  const resetFilters = () => {
    setSearchQuery('')
    setStockStatus('')
    setExpiryStatus('')
    setCategoryId('')
    setChildCategoryId('')
    setDosageForm('')
    setManufacturer('')
    setSortKey('name')
    setSortDirection('asc')
    setPage(1)
  }

<<<<<<< HEAD
  const handleSaveSettings = (values) => {
    if (!settingsMedicine) return
    setSettingsError('')
    const result = updateInventorySettings(settingsMedicine.id, values, user)
=======
  const handleSaveSettings = async (values) => {
    if (!settingsMedicine) return
    setSettingsError('')
    const result = await updateInventorySettings(settingsMedicine.id, values, user)
>>>>>>> origin/feature/frontend-integration
    if (!result.ok) {
      setSettingsError(result.error)
      return
    }
    setSettingsMedicine(null)
  }

  const loading =
    loadState.status === 'loading' ||
    loadState.status === 'idle' ||
    catalogueLoadState.status === 'loading' ||
    catalogueLoadState.status === 'idle'

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Inventory Management"
          description="Manage medicines, batches, stock levels and expiry dates."
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-card" />
          ))}
        </div>
        <Card title="Medicine inventory" padded={false}>
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        </Card>
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Inventory Management"
          description="Manage medicines, batches, stock levels and expiry dates."
        />
        <Card>
          <ErrorState
            title="Could not load inventory"
            description={loadState.error}
            onRetry={retryLoad}
          />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description="Manage medicines, batches, stock levels and expiry dates."
        actions={
          <>
            <Button variant="outline" to={routePaths.pharmacy.inventoryMovements}>
              Stock movements
            </Button>
            <Button to={routePaths.pharmacy.inventoryAdd}>Add medicine</Button>
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total medicines" value={kpis.totalMedicines} icon={Package} tone="primary" />
        <StatCard label="Total batches" value={kpis.totalBatches} icon={Boxes} tone="info" />
        <StatCard label="Low stock" value={kpis.lowStock} icon={AlertTriangle} tone="pending" />
        <StatCard label="Out of stock" value={kpis.outOfStock} icon={PackageX} tone="danger" />
        <StatCard label="Expiring soon" value={kpis.expiringSoon} icon={CalendarClock} tone="pending" />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <InventoryAlertList
          title="Low stock alerts"
          description="Medicines below their configured threshold."
          alerts={alerts.lowStock}
          emptyTitle="No low stock alerts"
        />
        <InventoryAlertList
          title="Expiring soon"
          description="Valid batches expiring within 60 days."
          alerts={alerts.expiringSoon}
          emptyTitle="No batches expiring soon"
        />
        <InventoryAlertList
          title="Expired batches"
          description="Excluded from customer-available stock."
          alerts={alerts.expired}
          emptyTitle="No expired batches"
        />
      </section>

      <Card
        title="Medicine inventory"
        description="Physical, reserved, and available stock per medicine. Reserved values are mock-only until reservations sync (IM-9)."
        padded={false}
      >
        <div className="space-y-4 px-4 pt-4 sm:px-5 sm:pt-5">
          <InventoryFilters
            searchQuery={searchQuery}
            onSearchQueryChange={(value) => {
              setSearchQuery(value)
              setPage(1)
            }}
            stockStatus={stockStatus}
            onStockStatusChange={(value) => {
              setStockStatus(value)
              setPage(1)
            }}
            expiryStatus={expiryStatus}
            onExpiryStatusChange={(value) => {
              setExpiryStatus(value)
              setPage(1)
            }}
            categoryId={categoryId}
            onCategoryIdChange={(value) => {
              setCategoryId(value)
              setPage(1)
            }}
            childCategoryId={childCategoryId}
            onChildCategoryIdChange={(value) => {
              setChildCategoryId(value)
              setPage(1)
            }}
            dosageForm={dosageForm}
            onDosageFormChange={(value) => {
              setDosageForm(value)
              setPage(1)
            }}
            manufacturer={manufacturer}
            onManufacturerChange={(value) => {
              setManufacturer(value)
              setPage(1)
            }}
            sortKey={sortKey}
            onSortKeyChange={setSortKey}
            sortDirection={sortDirection}
            onSortDirectionChange={setSortDirection}
            filterOptions={filterOptions}
            onReset={resetFilters}
          />
        </div>
        <InventoryTable
          rows={pageRows}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          onEditSettings={(row) => {
            setSettingsError('')
            setSettingsMedicine(medicines.find((item) => item.id === row.id) ?? row)
          }}
          onOpenRowDrawer={setDrawerRow}
        />
        <InventoryMobileList
          rows={pageRows}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          onEditSettings={(row) => {
            setSettingsError('')
            setSettingsMedicine(medicines.find((item) => item.id === row.id) ?? row)
          }}
          onOpenRowDrawer={setDrawerRow}
        />
        {filtered.length > 0 ? (
          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        ) : null}
      </Card>

      <InventorySettingsModal
        open={Boolean(settingsMedicine)}
        medicine={settingsMedicine}
        canEdit={editPermission.ok}
        saveError={settingsError}
        onClose={() => {
          setSettingsMedicine(null)
          setSettingsError('')
        }}
        onSave={handleSaveSettings}
      />

      <InventoryRowDrawer open={Boolean(drawerRow)} row={drawerRow} onClose={() => setDrawerRow(null)} />
    </div>
  )
}
