import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import {
  EXPIRY_STATUS_FILTER_OPTIONS,
  STOCK_STATUS_FILTER_OPTIONS,
} from '../../../../constants/inventoryStatus'

export function InventoryFilters({
  searchQuery,
  onSearchQueryChange,
  stockStatus,
  onStockStatusChange,
  expiryStatus,
  onExpiryStatusChange,
  categoryId,
  onCategoryIdChange,
  childCategoryId,
  onChildCategoryIdChange,
  dosageForm,
  onDosageFormChange,
  manufacturer,
  onManufacturerChange,
  sortKey,
  onSortKeyChange,
  sortDirection,
  onSortDirectionChange,
  filterOptions,
  onReset,
}) {
  return (
    <div className="space-y-4">
      <SearchInput
        label="Search inventory"
        placeholder="Name, brand, generic, SKU, composition, manufacturer…"
        value={searchQuery}
        onChange={(event) => onSearchQueryChange(event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Select
          label="Stock level"
          value={stockStatus}
          onChange={(event) => onStockStatusChange(event.target.value)}
          options={STOCK_STATUS_FILTER_OPTIONS}
        />
        <Select
          label="Expiry status"
          value={expiryStatus}
          onChange={(event) => onExpiryStatusChange(event.target.value)}
          options={EXPIRY_STATUS_FILTER_OPTIONS}
        />
        <Select
          label="Category"
          value={categoryId}
          onChange={(event) => onCategoryIdChange(event.target.value)}
          options={filterOptions.parentCategories}
        />
        <Select
          label="Subcategory"
          value={childCategoryId}
          onChange={(event) => onChildCategoryIdChange(event.target.value)}
          options={filterOptions.childCategories}
        />
        <Select
          label="Dosage form"
          value={dosageForm}
          onChange={(event) => onDosageFormChange(event.target.value)}
          options={filterOptions.dosageForms}
        />
        <Select
          label="Manufacturer"
          value={manufacturer}
          onChange={(event) => onManufacturerChange(event.target.value)}
          options={filterOptions.manufacturers}
        />
        <Select
          label="Sort by"
          value={sortKey}
          onChange={(event) => onSortKeyChange(event.target.value)}
          options={[
            { value: 'name', label: 'Medicine name' },
            { value: 'availableStock', label: 'Available stock' },
            { value: 'physicalStock', label: 'Physical stock' },
            { value: 'nearestExpiry', label: 'Nearest expiry' },
          ]}
        />
        <Select
          label="Order"
          value={sortDirection}
          onChange={(event) => onSortDirectionChange(event.target.value)}
          options={[
            { value: 'asc', label: 'Ascending' },
            { value: 'desc', label: 'Descending' },
          ]}
        />
      </div>
      <div>
        <Button type="button" variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReset}>
          Clear filters
        </Button>
      </div>
    </div>
  )
}
