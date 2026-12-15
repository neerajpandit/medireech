import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ClipboardList, PackagePlus } from 'lucide-react'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { Badge } from '../../../components/ui/Badge'
import { CATALOGUE_STATUS, DOSAGE_FORM, DOSAGE_FORM_LABELS, PRESCRIPTION_TYPE, PRESCRIPTION_TYPE_LABELS } from '../../../constants/medicines'
import { getChildCategories, getRootCategories } from '../../../constants/medicineCategories'
import { routePaths } from '../../../routes/routePaths'
import { isCatalogueAddable } from '../../admin/utils/medicineCatalogueAdapter'
import { formatDosageForm, formatPrescriptionType, formatStrengthSummary } from '../../admin/utils/medicineDisplay'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { CategoryBreadcrumb } from '../components/catalogue/CategoryBreadcrumb'
import { CatalogueMedicineDrawer } from '../components/catalogue/CatalogueMedicineDrawer'
import { useInventory } from '../context/InventoryProvider'
import { filterCatalogueMedicines, listCatalogueManufacturers } from '../utils/catalogueQueries'
import { paginateRows } from '../../admin/utils/supportTicketQueries'

const PAGE_SIZE = 10

export function PharmacyCataloguePage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const { ensureLoaded: loadCatalogue, loadState: catalogueState, medicines: catalogueMedicines, categories } =
    useMedicineCatalogue()
  const { ensureLoaded: loadInventory, loadState: inventoryState, medicines: inventoryMedicines } = useInventory()

  const [search, setSearch] = useState('')
  const [parentCategoryId, setParentCategoryId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [dosageForm, setDosageForm] = useState('')
  const [prescriptionType, setPrescriptionType] = useState('')
  const [manufacturer, setManufacturer] = useState('')
  const [catalogueStatus, setCatalogueStatus] = useState('')
  const [page, setPage] = useState(1)
  const [drawerMedicine, setDrawerMedicine] = useState(null)

  useEffect(() => {
    loadCatalogue()
    loadInventory()
  }, [loadCatalogue, loadInventory])

  const inventoryByCatalogueId = useMemo(() => {
    const map = new Map()
    inventoryMedicines.forEach((row) => {
      if (row.catalogueId) map.set(row.catalogueId, row.id)
    })
    return map
  }, [inventoryMedicines])

  const manufacturerOptions = useMemo(() => listCatalogueManufacturers(catalogueMedicines), [catalogueMedicines])

  const childCategoryOptions = useMemo(() => {
    const rootId = getRootCategories(categories)[0]?.id
    const parent = parentCategoryId || rootId
    return getChildCategories(parent, categories)
  }, [categories, parentCategoryId])

  const filtered = useMemo(
    () =>
      filterCatalogueMedicines(
        catalogueMedicines,
        {
          search,
          parentCategoryId: categoryId ? '' : parentCategoryId,
          categoryId,
          dosageForm: dosageForm || '',
          prescriptionType: prescriptionType || '',
          manufacturer: manufacturer || '',
          catalogueStatus: catalogueStatus || '',
        },
        categories,
      ),
    [
      catalogueMedicines,
      categories,
      search,
      parentCategoryId,
      categoryId,
      dosageForm,
      prescriptionType,
      manufacturer,
      catalogueStatus,
    ],
  )

  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, PAGE_SIZE)

  const resetFilters = () => {
    setSearch('')
    setParentCategoryId('')
    setCategoryId('')
    setDosageForm('')
    setPrescriptionType('')
    setManufacturer('')
    setCatalogueStatus('')
    setPage(1)
  }

  const onFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setPage(1)
  }

  const loading =
    catalogueState.status === 'loading' ||
    catalogueState.status === 'idle' ||
    inventoryState.status === 'loading' ||
    inventoryState.status === 'idle'

  const error = catalogueState.status === 'error' ? catalogueState : null

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Catalogue'} description={route?.handle?.description} />
        <PageLoadingState label="Loading platform catalogue…" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Catalogue'} description={route?.handle?.description} />
        <ErrorState title="Could not load catalogue" description={error.error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const renderInventoryBadge = (row) => {
    if (inventoryByCatalogueId.has(row.id)) {
      return <Badge tone="success">In inventory</Badge>
    }
    if (!isCatalogueAddable(row)) {
      return <Badge tone="neutral">Unavailable</Badge>
    }
    return <Badge tone="info">Available to add</Badge>
  }

  const columns = [
    {
      key: 'name',
      header: 'Medicine',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.medicineName}</p>
          <p className="text-xs text-muted">{row.brandName}</p>
          {row.genericName ? <p className="text-xs text-muted">{row.genericName}</p> : null}
        </div>
      ),
    },
    {
      key: 'composition',
      header: 'Composition',
      render: (row) =>
        row.compositions?.map((c) => `${c.ingredientName} ${c.strength}${c.unit}`).join(' + ') ?? '—',
    },
    { key: 'form', header: 'Form', render: (row) => formatDosageForm(row.dosageForm) },
    {
      key: 'strength',
      header: 'Strength',
      render: (row) => formatStrengthSummary(row.compositions),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <CategoryBreadcrumb categoryId={row.therapeuticCategoryId} categories={categories} className="max-w-[14rem]" />
      ),
    },
    { key: 'manufacturer', header: 'Manufacturer', render: (row) => row.manufacturer ?? '—' },
    {
      key: 'rx',
      header: 'Prescription',
      render: (row) => formatPrescriptionType(row.prescriptionType),
    },
    {
      key: 'inventory',
      header: 'Inventory',
      render: (row) => renderInventoryBadge(row),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setDrawerMedicine(row)}>
            Details
          </Button>
          {inventoryByCatalogueId.has(row.id) ? (
            <Button size="sm" variant="ghost" to={routePaths.pharmacy.medicineDetails(inventoryByCatalogueId.get(row.id))}>
              View inventory
            </Button>
          ) : isCatalogueAddable(row) ? (
<<<<<<< HEAD
            <Button size="sm" to={`${routePaths.pharmacy.inventoryAdd}?catalogueId=${encodeURIComponent(row.id)}`}>
=======
            <Button size="sm" to={`${routePaths.pharmacy.inventoryAddManual}?catalogueId=${encodeURIComponent(row.id)}`}>
>>>>>>> origin/feature/frontend-integration
              Add to inventory
            </Button>
          ) : null}
        </div>
      ),
    },
  ]

  const selectedCategoryTrail = categoryId || parentCategoryId

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Catalogue'}
<<<<<<< HEAD
        description="Browse the official MediReech medicine catalogue. You cannot edit central records here."
=======
        description="Browse the official MediReach medicine catalogue. You cannot edit central records here."
>>>>>>> origin/feature/frontend-integration
        actions={
          <>
            <Button variant="outline" leftIcon={<ClipboardList className="h-4 w-4" />} to={routePaths.pharmacy.medicineSuggestions}>
              Medicine suggestions
            </Button>
            <Button leftIcon={<PackagePlus className="h-4 w-4" />} to={routePaths.pharmacy.inventoryAdd}>
              Add from catalogue
            </Button>
          </>
        }
      />

      <Card title="Search & filters">
        {selectedCategoryTrail ? (
          <div className="mb-4 rounded-lg bg-mint px-3 py-2">
            <p className="text-xs font-medium text-primary">Category filter</p>
            <CategoryBreadcrumb categoryId={categoryId || parentCategoryId} categories={categories} className="mt-1" />
          </div>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <SearchInput
            label="Search"
            placeholder="Name, brand, generic, composition, manufacturer"
            value={search}
            onChange={onFilterChange(setSearch)}
          />
          <Select
            label="Parent category"
            value={parentCategoryId}
            onChange={(event) => {
              setParentCategoryId(event.target.value)
              setCategoryId('')
              setPage(1)
            }}
            options={[
              { value: '', label: 'All categories' },
              ...getRootCategories(categories).map((row) => ({ value: row.id, label: row.name })),
            ]}
          />
          <Select
            label="Subcategory"
            value={categoryId}
            onChange={onFilterChange(setCategoryId)}
            options={[
              { value: '', label: 'Any subcategory' },
              ...childCategoryOptions.map((row) => ({ value: row.id, label: row.name })),
            ]}
          />
          <Select
            label="Dosage form"
            value={dosageForm}
            onChange={onFilterChange(setDosageForm)}
            options={[
              { value: '', label: 'All forms' },
              ...Object.entries(DOSAGE_FORM).map(([, value]) => ({
                value,
                label: DOSAGE_FORM_LABELS[value] ?? value,
              })),
            ]}
          />
          <Select
            label="Prescription type"
            value={prescriptionType}
            onChange={onFilterChange(setPrescriptionType)}
            options={[
              { value: '', label: 'All types' },
              ...Object.entries(PRESCRIPTION_TYPE).map(([, value]) => ({
                value,
                label: PRESCRIPTION_TYPE_LABELS[value] ?? value,
              })),
            ]}
          />
          <Select
            label="Manufacturer"
            value={manufacturer}
            onChange={onFilterChange(setManufacturer)}
            options={[{ value: '', label: 'All manufacturers' }, ...manufacturerOptions.map((value) => ({ value, label: value }))]}
          />
          <Select
            label="Catalogue status"
            value={catalogueStatus}
            onChange={onFilterChange(setCatalogueStatus)}
            options={[
              { value: '', label: 'Active only' },
              { value: CATALOGUE_STATUS.INACTIVE, label: 'Inactive only' },
              { value: 'ALL', label: 'All statuses' },
            ]}
          />
          <div className="flex items-end">
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Catalogue medicines" description={`${total} medicines match your filters`} padded={false}>
        <div className="hidden lg:block">
          <DataTable
            columns={columns}
            rows={pageRows}
            getRowKey={(row) => row.id}
            emptyTitle="No medicines match"
            emptyDescription="Try different filters or submit a medicine suggestion."
          />
        </div>
        <div className="p-4 lg:hidden">
          {pageRows.length ? (
            <ul className="space-y-3">
              {pageRows.map((row) => (
                <li key={row.id} className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{row.medicineName}</p>
                      <p className="text-xs text-muted">{row.brandName}</p>
                    </div>
                    {renderInventoryBadge(row)}
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {formatDosageForm(row.dosageForm)} · {formatPrescriptionType(row.prescriptionType)}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setDrawerMedicine(row)}>
                      Details
                    </Button>
                    {!inventoryByCatalogueId.has(row.id) && isCatalogueAddable(row) ? (
                      <Button
                        size="sm"
<<<<<<< HEAD
                        to={`${routePaths.pharmacy.inventoryAdd}?catalogueId=${encodeURIComponent(row.id)}`}
=======
                        to={`${routePaths.pharmacy.inventoryAddManual}?catalogueId=${encodeURIComponent(row.id)}`}
>>>>>>> origin/feature/frontend-integration
                      >
                        Add
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No medicines match" description="Adjust filters or suggest a missing medicine." />
          )}
        </div>
        {total > 0 ? (
          <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={PAGE_SIZE} onPageChange={setPage} />
        ) : null}
      </Card>

      <CatalogueMedicineDrawer
        open={Boolean(drawerMedicine)}
        medicine={drawerMedicine}
        inInventory={drawerMedicine ? inventoryByCatalogueId.has(drawerMedicine.id) : false}
        inventoryMedicineId={drawerMedicine ? inventoryByCatalogueId.get(drawerMedicine.id) : null}
        onClose={() => setDrawerMedicine(null)}
      />
    </div>
  )
}
