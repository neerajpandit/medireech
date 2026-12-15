import { formatCatalogueField } from '../../../admin/utils/medicineCatalogueAdapter'
import { CategoryBreadcrumb } from './CategoryBreadcrumb'
import { MEDICINE_CATEGORIES } from '../../../../constants/medicineCategories'

<<<<<<< HEAD
export function CatalogueSummaryCard({ item, title = 'Catalogue details' }) {
  if (!item) return null

  return (
    <section className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm" aria-label={title}>
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-1 text-xs text-muted">Read-only central catalogue record · ID {item.catalogueId ?? item.id}</p>
=======
export function CatalogueSummaryCard({ item, title = 'Catalogue details', subtitle }) {
  if (!item) return null

  const isLocal = item.isPharmacyLocal

  return (
    <section className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm" aria-label={title}>
      <p className="font-semibold text-ink">{title}</p>
      {subtitle ? <p className="mt-1 text-xs text-muted">{subtitle}</p> : null}
      {!isLocal ? (
        <p className="mt-1 text-xs text-muted">Read-only central catalogue record · ID {item.catalogueId ?? item.id}</p>
      ) : null}
>>>>>>> origin/feature/frontend-integration
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-muted">Medicine name</dt>
          <dd className="font-medium text-ink">{formatCatalogueField(item.medicineName ?? item.name)}</dd>
        </div>
        <div>
          <dt className="text-muted">Brand</dt>
          <dd className="font-medium text-ink">{formatCatalogueField(item.brandName ?? item.brand)}</dd>
        </div>
        <div>
          <dt className="text-muted">Generic name</dt>
          <dd>{formatCatalogueField(item.genericName)}</dd>
        </div>
        <div>
          <dt className="text-muted">Manufacturer</dt>
          <dd>{formatCatalogueField(item.manufacturer)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted">Composition</dt>
          <dd>{formatCatalogueField(item.composition)}</dd>
        </div>
        <div>
          <dt className="text-muted">Dosage form</dt>
          <dd>{formatCatalogueField(item.dosageFormLabel ?? item.dosageForm)}</dd>
        </div>
        <div>
          <dt className="text-muted">Strength</dt>
          <dd>{formatCatalogueField(item.strength)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted">Category</dt>
          <dd className="mt-1">
            <CategoryBreadcrumb categoryId={item.therapeuticCategoryId} categories={MEDICINE_CATEGORIES} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">Pack size</dt>
          <dd>{formatCatalogueField(item.packSizeLabel)}</dd>
        </div>
        <div>
          <dt className="text-muted">Base unit</dt>
          <dd>{formatCatalogueField(item.baseUnit)}</dd>
        </div>
        <div>
          <dt className="text-muted">Route</dt>
          <dd>{formatCatalogueField(item.routeOfAdministration)}</dd>
        </div>
        <div>
          <dt className="text-muted">Storage</dt>
          <dd>{formatCatalogueField(item.storageRequirements)}</dd>
        </div>
        <div>
          <dt className="text-muted">Prescription</dt>
          <dd>{formatCatalogueField(item.prescriptionTypeLabel ?? item.prescriptionCategory)}</dd>
        </div>
        <div>
          <dt className="text-muted">Product type</dt>
          <dd>{formatCatalogueField(item.productType)}</dd>
        </div>
      </dl>
    </section>
  )
}
