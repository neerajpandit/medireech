import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import {
  MOVEMENT_DIRECTION_FILTER_OPTIONS,
  MOVEMENT_TYPE_FILTER_OPTIONS,
} from '../../../../constants/stockMovements'

export function MovementFilters({
  searchQuery,
  onSearchQueryChange,
  movementType,
  onMovementTypeChange,
  direction,
  onDirectionChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  performedBy,
  onPerformedByChange,
  sortKey,
  onSortKeyChange,
  sortDirection,
  onSortDirectionChange,
  onReset,
}) {
  return (
    <div className="space-y-4">
      <SearchInput
        label="Search movements"
        placeholder="Medicine, batch, reason, performer…"
        value={searchQuery}
        onChange={(event) => onSearchQueryChange(event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Select
          label="Movement type"
          value={movementType}
          onChange={(event) => onMovementTypeChange(event.target.value)}
          options={MOVEMENT_TYPE_FILTER_OPTIONS}
        />
        <Select
          label="Direction"
          value={direction}
          onChange={(event) => onDirectionChange(event.target.value)}
          options={MOVEMENT_DIRECTION_FILTER_OPTIONS}
        />
        <Input label="From date" type="date" value={dateFrom} onChange={(event) => onDateFromChange(event.target.value)} />
        <Input label="To date" type="date" value={dateTo} onChange={(event) => onDateToChange(event.target.value)} />
        <Input
          label="Performed by"
          value={performedBy}
          onChange={(event) => onPerformedByChange(event.target.value)}
          placeholder="Name filter"
        />
        <Select
          label="Sort by"
          value={sortKey}
          onChange={(event) => onSortKeyChange(event.target.value)}
          options={[
            { value: 'movementDate', label: 'Date & time' },
            { value: 'medicine', label: 'Medicine name' },
            { value: 'quantity', label: 'Quantity' },
            { value: 'type', label: 'Movement type' },
          ]}
        />
        <Select
          label="Order"
          value={sortDirection}
          onChange={(event) => onSortDirectionChange(event.target.value)}
          options={[
            { value: 'desc', label: 'Newest first' },
            { value: 'asc', label: 'Oldest first' },
          ]}
        />
      </div>
      <Button type="button" variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReset}>
        Clear filters
      </Button>
    </div>
  )
}
