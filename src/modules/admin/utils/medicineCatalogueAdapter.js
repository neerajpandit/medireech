import { CATALOGUE_STATUS } from '../../../constants/medicines'
import { buildCategoryBreadcrumb, buildCategoryIndex } from '../../../constants/medicineCategories'
import {
  formatCompositionLine,
  formatDosageForm,
  formatPackSize,
  formatPrescriptionType,
  formatStrengthSummary,
  isCustomerSearchable,
} from './medicineDisplay'

const UNAVAILABLE = null

export function isCatalogueAddable(medicine) {
  return (
    medicine.catalogueStatus === CATALOGUE_STATUS.ACTIVE &&
    medicine.searchVisibility === true
  )
}

/** Backward-compatible alias used by inventory browse rules. */
export { isCustomerSearchable }

export function buildCatalogueSearchHaystack(medicine, categories) {
  const index = buildCategoryIndex(categories)
  const category = medicine.therapeuticCategoryId ? index[medicine.therapeuticCategoryId] : null
  const breadcrumb = buildCategoryBreadcrumb(medicine.therapeuticCategoryId, categories)
    .map((row) => row.name)
    .join(' ')

  return [
    medicine.id,
    medicine.medicineName,
    medicine.brandName,
    medicine.genericName,
    formatCompositionLine(medicine.compositions),
    formatStrengthSummary(medicine.compositions),
    medicine.dosageForm,
    medicine.manufacturer,
    category?.name,
    breadcrumb,
    medicine.prescriptionType,
    medicine.productType,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

export function medicineToInventoryCatalogueItem(medicine, categories) {
  const categoryIndex = buildCategoryIndex(categories)
  const category = medicine.therapeuticCategoryId
    ? categoryIndex[medicine.therapeuticCategoryId]
    : null
  const breadcrumb = buildCategoryBreadcrumb(medicine.therapeuticCategoryId, categories)

  return {
    catalogueId: medicine.id,
    id: medicine.id,
    medicineName: medicine.medicineName ?? UNAVAILABLE,
    name: medicine.medicineName ?? '—',
    brandName: medicine.brandName ?? UNAVAILABLE,
    brand: medicine.brandName ?? '—',
    genericName: medicine.genericName ?? UNAVAILABLE,
    compositions: medicine.compositions ?? [],
    composition: formatCompositionLine(medicine.compositions),
    therapeuticCategoryId: medicine.therapeuticCategoryId ?? UNAVAILABLE,
    therapeuticCategoryName: category?.name ?? UNAVAILABLE,
    categoryBreadcrumb: breadcrumb.map((row) => row.name),
    dosageForm: medicine.dosageForm ?? UNAVAILABLE,
    dosageFormLabel: formatDosageForm(medicine.dosageForm),
    strength: formatStrengthSummary(medicine.compositions),
    manufacturer: medicine.manufacturer ?? UNAVAILABLE,
    packSize: medicine.packSize ?? UNAVAILABLE,
    packSizeLabel: formatPackSize(medicine.packSize),
    baseUnit: medicine.packSize?.unit ?? UNAVAILABLE,
    routeOfAdministration: medicine.routeOfAdministration ?? UNAVAILABLE,
    storageRequirements: medicine.storageRequirements ?? UNAVAILABLE,
    prescriptionType: medicine.prescriptionType ?? UNAVAILABLE,
    prescriptionCategory:
      medicine.prescriptionType === 'OTC'
        ? 'OTC'
        : medicine.prescriptionType === 'SCHEDULED_DRUG'
          ? 'Scheduled'
          : medicine.prescriptionType
            ? 'Prescription'
            : UNAVAILABLE,
    prescriptionTypeLabel: formatPrescriptionType(medicine.prescriptionType),
    productType: medicine.productType ?? UNAVAILABLE,
    activeStatus: medicine.catalogueStatus ?? UNAVAILABLE,
    catalogueStatus: medicine.catalogueStatus ?? UNAVAILABLE,
    searchVisibility: medicine.searchVisibility ?? false,
    isAddable: isCatalogueAddable(medicine),
    description: medicine.description ?? UNAVAILABLE,
  }
}

export function formatCatalogueField(value, fallback = '—') {
  if (value === UNAVAILABLE || value === null || value === undefined || value === '') {
    return fallback
  }
  return value
}
