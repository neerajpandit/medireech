import { buildCategoryIndex } from '../../../constants/medicineCategories'
import { medicineToInventoryCatalogueItem } from '../../admin/utils/medicineCatalogueAdapter'
import { daysUntil, enrichMedicineRow, isBatchExpired } from './inventoryCalculations'
export { findPharmacySkuDuplicate, getMedicineStockLevel } from './inventorySearchHelpers'
import { getMedicineStockLevel } from './inventorySearchHelpers'

function matchesCategory(row, categoryId, categories) {
  if (!categoryId) return true
  if (!row.therapeuticCategoryId) return false
  const index = buildCategoryIndex(categories)
  let current = row.therapeuticCategoryId
  while (current) {
    if (current === categoryId) return true
    current = index[current]?.parentId ?? null
  }
  return false
}

function matchesChildCategory(row, childCategoryId) {
  if (!childCategoryId) return true
  return row.therapeuticCategoryId === childCategoryId
}

function buildSearchHaystack(row) {
  return [
    row.name,
    row.brand,
    row.genericName,
    row.composition,
    row.catalogueId,
    row.strength,
    row.pharmacySku,
    row.manufacturer,
    row.therapeuticCategoryName,
    ...(row.categoryBreadcrumb ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

export function filterInventoryRows(
  rows,
  {
    searchQuery,
    stockStatus,
    expiryStatus,
    /** @deprecated use expiryStatus */
    expiryRange,
    categoryId,
    childCategoryId,
    dosageForm,
    manufacturer,
  },
  categories = [],
) {
  const query = searchQuery.trim().toLowerCase()

  return rows.filter((row) => {
    if (stockStatus && getMedicineStockLevel(row.stockStatus) !== stockStatus) return false

    const rowExpiry = row.expiryStatus ?? 'NORMAL'
    if (expiryStatus && rowExpiry !== expiryStatus) return false

    if (expiryRange === 'expiring_soon') {
      if (rowExpiry !== 'NEAR_EXPIRY' && rowExpiry !== 'CRITICAL_EXPIRY') return false
    }
    if (expiryRange === 'expired') {
      if (rowExpiry !== 'EXPIRED') return false
    }
    if (expiryRange === 'valid') {
      if (rowExpiry === 'EXPIRED') return false
    }

    if (!matchesCategory(row, categoryId, categories)) return false
    if (!matchesChildCategory(row, childCategoryId)) return false
    if (dosageForm && row.dosageForm !== dosageForm) return false
    if (manufacturer && row.manufacturer !== manufacturer) return false

    if (!query) return true
    return buildSearchHaystack(row).includes(query)
  })
}

export function sortInventoryRows(rows, sortKey, sortDirection = 'asc') {
  const copy = [...rows]
  const factor = sortDirection === 'desc' ? -1 : 1

  copy.sort((left, right) => {
    if (sortKey === 'name') return left.name.localeCompare(right.name) * factor
    if (sortKey === 'availableStock') return (left.availableStock - right.availableStock) * factor
    if (sortKey === 'physicalStock') return (left.physicalStock - right.physicalStock) * factor
    if (sortKey === 'nearestExpiry') {
      const leftDate = left.nearestExpiry ? new Date(left.nearestExpiry).getTime() : Infinity
      const rightDate = right.nearestExpiry ? new Date(right.nearestExpiry).getTime() : Infinity
      return (leftDate - rightDate) * factor
    }
    return 0
  })

  return copy
}

export function paginateInventoryRows(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return {
    page: safePage,
    pageCount,
    rows: rows.slice(start, start + pageSize),
  }
}

export function mergeInventoryRowWithCatalogue(enrichedRow, catalogueMedicine, categories) {
  if (!catalogueMedicine) return enrichedRow
  const catalogueFields = medicineToInventoryCatalogueItem(catalogueMedicine, categories)
  return {
    ...enrichedRow,
    genericName: catalogueFields.genericName,
    manufacturer: catalogueFields.manufacturer ?? enrichedRow.manufacturer,
    therapeuticCategoryId: catalogueFields.therapeuticCategoryId,
    therapeuticCategoryName: catalogueFields.therapeuticCategoryName,
    categoryBreadcrumb: catalogueFields.categoryBreadcrumb,
    dosageForm: catalogueFields.dosageFormLabel ?? enrichedRow.dosageForm,
    dosageFormRaw: catalogueFields.dosageForm,
    packSizeLabel: catalogueFields.packSizeLabel,
    baseUnit: catalogueFields.baseUnit,
    routeOfAdministration: catalogueFields.routeOfAdministration,
    storageRequirements: catalogueFields.storageRequirements,
    prescriptionCategory:
      catalogueFields.prescriptionCategory ?? enrichedRow.prescriptionCategory,
    composition: catalogueFields.composition || enrichedRow.composition,
    strength: catalogueFields.strength || enrichedRow.strength,
    brand: catalogueFields.brand || enrichedRow.brand,
    name: enrichedRow.name || catalogueFields.name,
  }
}

export function buildMedicineRows(medicines, batches, { catalogueMedicines = [], categories = [] } = {}, now = Date.now()) {
  const catalogueById = Object.fromEntries(catalogueMedicines.map((medicine) => [medicine.id, medicine]))
  return medicines.map((medicine) => {
    const enriched = enrichMedicineRow(medicine, batches, now)
    const catalogue = catalogueById[medicine.catalogueId]
    return mergeInventoryRowWithCatalogue(enriched, catalogue, categories)
  })
}

export function collectInventoryFilterOptions(rows, categories) {
  const manufacturers = new Set()
  const dosageForms = new Set()
  rows.forEach((row) => {
    if (row.manufacturer && row.manufacturer !== null) manufacturers.add(row.manufacturer)
    const form = row.dosageFormRaw ?? row.dosageForm
    if (form && form !== null) dosageForms.add(form)
  })

  const parentCategories = categories.filter((row) => !row.parentId)
  const childCategories = categories.filter((row) => row.parentId)

  return {
    manufacturers: [{ value: '', label: 'All manufacturers' }].concat(
      [...manufacturers].sort().map((value) => ({ value, label: value })),
    ),
    dosageForms: [{ value: '', label: 'All dosage forms' }].concat(
      [...dosageForms].sort().map((value) => ({ value, label: value })),
    ),
    parentCategories: [{ value: '', label: 'All categories' }].concat(
      parentCategories.map((row) => ({ value: row.id, label: row.name })),
    ),
    childCategories: [{ value: '', label: 'All subcategories' }].concat(
      childCategories.map((row) => ({ value: row.id, label: row.name })),
    ),
  }
}

export function medicineHasBatchNumber(medicineId, batchNumber, batches, excludeBatchId) {
  const normalized = batchNumber.trim().toLowerCase()
  return batches.some(
    (batch) =>
      batch.medicineId === medicineId &&
      batch.id !== excludeBatchId &&
      batch.batchNumber.trim().toLowerCase() === normalized,
  )
}

export function findCatalogueDuplicate(medicines, catalogueId) {
  return medicines.find((medicine) => medicine.catalogueId === catalogueId) ?? null
}

<<<<<<< HEAD
=======
const norm = (value) => String(value ?? '').trim().toLowerCase()

export function findLocalMedicineDuplicate(medicines, { medicineName, strength, dosageForm }) {
  const nameKey = norm(medicineName)
  const strengthKey = norm(strength)
  const formKey = norm(dosageForm)
  return (
    medicines.find(
      (row) => norm(row.name) === nameKey && norm(row.strength) === strengthKey && norm(row.dosageForm) === formKey,
    ) ?? null
  )
}

>>>>>>> origin/feature/frontend-integration
export function batchExpiryFilter(batch, expiryRange, now = Date.now()) {
  if (!expiryRange) return true
  const expired = isBatchExpired(batch, now)
  const days = daysUntil(batch.expiryDate, now)
  if (expiryRange === 'expired') return expired
  if (expiryRange === 'valid') return !expired
  if (expiryRange === 'expiring_soon') return !expired && days <= 60
  return true
}
