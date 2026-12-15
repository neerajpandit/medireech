import { Drawer } from '../../../../components/ui/Drawer'
import { Button } from '../../../../components/ui/Button'
import { Badge } from '../../../../components/ui/Badge'
import { CATALOGUE_STATUS } from '../../../../constants/medicines'
import {
  formatCatalogueField,
  isCatalogueAddable,
  medicineToInventoryCatalogueItem,
} from '../../../admin/utils/medicineCatalogueAdapter'
import { routePaths } from '../../../../routes/routePaths'
import { CategoryBreadcrumb } from './CategoryBreadcrumb'
import { MEDICINE_CATEGORIES } from '../../../../constants/medicineCategories'

export function CatalogueMedicineDrawer({ open, medicine, inInventory, inventoryMedicineId, onClose }) {
  if (!medicine) return null

  const item = medicineToInventoryCatalogueItem(medicine, MEDICINE_CATEGORIES)
  const addable = isCatalogueAddable(medicine)
  const inactive = medicine.catalogueStatus === CATALOGUE_STATUS.INACTIVE

  return (
    <Drawer open={open} title={item.name} description={`Catalogue ID ${item.catalogueId}`} onClose={onClose} layout="panel">
      <div className="mb-4 flex flex-wrap gap-2">
        {inactive ? <Badge tone="neutral">Inactive catalogue</Badge> : <Badge tone="success">Active catalogue</Badge>}
        {inInventory ? (
          <Badge tone="info">In your inventory</Badge>
        ) : addable ? (
          <Badge tone="success">Available to add</Badge>
        ) : (
          <Badge tone="pending">Not available to add</Badge>
        )}
      </div>

      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-muted">Generic name</dt>
          <dd className="font-medium text-ink">{formatCatalogueField(item.genericName)}</dd>
        </div>
        <div>
          <dt className="text-muted">Brand</dt>
          <dd className="font-medium text-ink">{formatCatalogueField(item.brand)}</dd>
        </div>
        <div>
          <dt className="text-muted">Composition</dt>
          <dd className="font-medium text-ink">{formatCatalogueField(item.composition)}</dd>
        </div>
        <div>
          <dt className="text-muted">Category</dt>
          <dd className="mt-1">
            <CategoryBreadcrumb categoryId={item.therapeuticCategoryId} categories={MEDICINE_CATEGORIES} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">Dosage form & strength</dt>
          <dd>
            {formatCatalogueField(item.dosageFormLabel)} · {formatCatalogueField(item.strength)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Manufacturer</dt>
          <dd>{formatCatalogueField(item.manufacturer)}</dd>
        </div>
        <div>
          <dt className="text-muted">Pack size / base unit</dt>
          <dd>
            {formatCatalogueField(item.packSizeLabel)} · {formatCatalogueField(item.baseUnit)}
          </dd>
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
          <dt className="text-muted">Prescription classification</dt>
          <dd>{formatCatalogueField(item.prescriptionTypeLabel)}</dd>
        </div>
        <div>
          <dt className="text-muted">Product type</dt>
          <dd>{formatCatalogueField(item.productType)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs text-muted">
        Central catalogue is read-only for pharmacies. Suggest missing medicines via Medicine Suggestions.
      </p>
      <div className="mt-6 flex flex-col gap-2">
        {inInventory && inventoryMedicineId ? (
          <Button to={routePaths.pharmacy.medicineDetails(inventoryMedicineId)}>View inventory record</Button>
        ) : addable ? (
<<<<<<< HEAD
          <Button to={`${routePaths.pharmacy.inventoryAdd}?catalogueId=${encodeURIComponent(medicine.id)}`}>
=======
          <Button to={`${routePaths.pharmacy.inventoryAddManual}?catalogueId=${encodeURIComponent(medicine.id)}`}>
>>>>>>> origin/feature/frontend-integration
            Add to inventory
          </Button>
        ) : (
          <p className="rounded-lg bg-pending-soft px-3 py-2 text-sm text-pending">
            This catalogue medicine cannot be added while inactive or hidden from pharmacy selection.
          </p>
        )}
        <Button variant="outline" to={routePaths.pharmacy.medicineSuggestionsNew}>
          Suggest missing medicine
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    </Drawer>
  )
}
