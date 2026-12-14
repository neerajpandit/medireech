import { CATALOGUE_STATUS } from '../../../constants/medicines'
import {
  buildCategoryBreadcrumb,
  getDescendantCategoryIds,
  MEDICINE_CATEGORIES,
} from '../../../constants/medicineCategories'
import {
  buildCatalogueSearchHaystack,
  isCatalogueAddable,
  medicineToInventoryCatalogueItem,
} from '../../admin/utils/medicineCatalogueAdapter'

export function findInventoryMedicineByCatalogueId(inventoryMedicines, catalogueId) {
  return inventoryMedicines.find((row) => row.catalogueId === catalogueId) ?? null
}

export function filterCatalogueMedicines(
  medicines,
  filters = {},
  categories = MEDICINE_CATEGORIES,
) {
  const {
    search = '',
    parentCategoryId = '',
    categoryId = '',
    dosageForm = '',
    prescriptionType = '',
    manufacturer = '',
    catalogueStatus = '',
    productType = '',
  } = filters

  const normalizedSearch = search.trim().toLowerCase()
  const categoryScope = categoryId
    ? [categoryId]
    : parentCategoryId
      ? getDescendantCategoryIds(parentCategoryId, categories)
      : null

  return medicines.filter((medicine) => {
    if (catalogueStatus === 'ALL') {
      // no catalogue status filter
    } else if (catalogueStatus === CATALOGUE_STATUS.INACTIVE) {
      if (medicine.catalogueStatus !== CATALOGUE_STATUS.INACTIVE) return false
    } else {
      if (medicine.catalogueStatus !== CATALOGUE_STATUS.ACTIVE) return false
    }

    if (dosageForm && medicine.dosageForm !== dosageForm) return false
    if (prescriptionType && medicine.prescriptionType !== prescriptionType) return false
    if (manufacturer && medicine.manufacturer !== manufacturer) return false
    if (productType && medicine.productType !== productType) return false

    if (categoryScope?.length) {
      const medicineCategoryId = medicine.therapeuticCategoryId ?? ''
      if (!categoryScope.includes(medicineCategoryId)) return false
    }

    if (!normalizedSearch) return true
    return buildCatalogueSearchHaystack(medicine, categories).includes(normalizedSearch)
  })
}

export function filterSelectableCatalogueMedicines(
  medicines,
  query,
  excludeCatalogueIds = [],
  categories = MEDICINE_CATEGORIES,
) {
  const normalized = query.trim().toLowerCase()
  return medicines.filter((medicine) => {
    if (!isCatalogueAddable(medicine)) return false
    if (excludeCatalogueIds.includes(medicine.id)) return false
    if (!normalized) return true
    return buildCatalogueSearchHaystack(medicine, categories).includes(normalized)
  })
}

export function mapCatalogueMedicineRow(medicine, categories = MEDICINE_CATEGORIES) {
  return medicineToInventoryCatalogueItem(medicine, categories)
}

export function getCatalogueBreadcrumb(categoryId, categories = MEDICINE_CATEGORIES) {
  return buildCategoryBreadcrumb(categoryId, categories)
}

/** @deprecated Use filterCatalogueMedicines */
export function filterBrowseCatalogueMedicines(medicines, { search, dosageForm, prescriptionType }) {
  return filterCatalogueMedicines(medicines, {
    search,
    dosageForm: dosageForm || '',
    prescriptionType: prescriptionType || '',
    activeOnly: true,
  })
}

export function listCatalogueManufacturers(medicines) {
  const values = new Set()
  for (const medicine of medicines) {
    if (medicine.manufacturer) values.add(medicine.manufacturer)
  }
  return [...values].sort((left, right) => left.localeCompare(right))
}
