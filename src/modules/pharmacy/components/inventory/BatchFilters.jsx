import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import {
  BATCH_STATUS_FILTER_OPTIONS,
  EXPIRY_STATUS_FILTER_OPTIONS,
} from '../../../../constants/inventoryStatus'

export function BatchFilters({
  searchQuery,
  onSearchQueryChange,
  batchStatus,
  onBatchStatusChange,
  expiryStatus,
  onExpiryStatusChange,
  sortKey,
  onSortKeyChange,
  sortDirection,
  onSortDirectionChange,
  onReset,
}) {
  return (
    <div className="space-y-4 border-b border-line px-4 pb-4 pt-4 sm:px-5">
      <SearchInput
        label="Search batches"
        placeholder="Batch number"
        value={searchQuery}
        onChange={(event) => onSearchQueryChange(event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Batch status"
          value={batchStatus}
          onChange={(event) => onBatchStatusChange(event.target.value)}
          options={BATCH_STATUS_FILTER_OPTIONS}
        />
        <Select
          label="Expiry status"
          value={expiryStatus}
          onChange={(event) => onExpiryStatusChange(event.target.value)}
          options={EXPIRY_STATUS_FILTER_OPTIONS}
        />
        <Select
          label="Sort by"
          value={sortKey}
          onChange={(event) => onSortKeyChange(event.target.value)}
          options={[
            { value: 'fefo', label: 'FEFO (recommended)' },
            { value: 'expiryDate', label: 'Expiry date' },
            { value: 'receivedDate', label: 'Received date' },
            { value: 'availableQuantity', label: 'Available quantity' },
            { value: 'physicalQuantity', label: 'Physical quantity' },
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
      <Button type="button" variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReset}>
        Clear filters
      </Button>
    </div>
  )
}
