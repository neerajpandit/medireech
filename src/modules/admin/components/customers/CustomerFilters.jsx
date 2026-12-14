import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'

export function CustomerFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  city,
  onCityChange,
  state,
  onStateChange,
  datePreset,
  onDatePresetChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  sortKey,
  onSortKeyChange,
  sortDirection,
  onSortDirectionChange,
  pageSize,
  onPageSizeChange,
  cityOptions,
  stateOptions,
  onReset,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
      <div className="xl:col-span-2">
        <SearchInput
          label="Search"
          placeholder="Name, customer ID, email or mobile"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Select
        label="Account status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        options={[
          { value: '', label: 'All statuses' },
          { value: 'ACTIVE', label: 'Active' },
          { value: 'RESTRICTED', label: 'Restricted' },
          { value: 'DEACTIVATED', label: 'Deactivated' },
        ]}
      />
      <Select
        label="City"
        value={city}
        onChange={(event) => onCityChange(event.target.value)}
        options={[{ value: '', label: 'All cities' }, ...cityOptions.map((value) => ({ value, label: value }))]}
      />
      <Select
        label="State"
        value={state}
        onChange={(event) => onStateChange(event.target.value)}
        options={[{ value: '', label: 'All states' }, ...stateOptions.map((value) => ({ value, label: value }))]}
      />
      <Select
        label="Registration date"
        value={datePreset}
        onChange={(event) => onDatePresetChange(event.target.value)}
        options={[
          { value: '', label: 'Any date' },
          { value: 'thisMonth', label: 'This month' },
          { value: 'last7', label: 'Last 7 days' },
          { value: 'last30', label: 'Last 30 days' },
          { value: 'custom', label: 'Custom range' },
        ]}
      />
      {datePreset === 'custom' ? (
        <>
          <Input label="From" type="date" value={customStart} onChange={(event) => onCustomStartChange(event.target.value)} />
          <Input label="To" type="date" value={customEnd} onChange={(event) => onCustomEndChange(event.target.value)} />
        </>
      ) : null}
      <Select
        label="Sort by"
        value={sortKey}
        onChange={(event) => onSortKeyChange(event.target.value)}
        options={[
          { value: 'registeredAt', label: 'Registration date' },
          { value: 'lastActivityAt', label: 'Latest activity' },
          { value: 'reservations', label: 'Most reservations' },
          { value: 'name', label: 'Name' },
        ]}
      />
      <Select
        label="Order"
        value={sortDirection}
        onChange={(event) => onSortDirectionChange(event.target.value)}
        options={[
          { value: 'desc', label: 'Newest / highest first' },
          { value: 'asc', label: 'Oldest / lowest first' },
        ]}
      />
      <Select
        label="Page size"
        value={String(pageSize)}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
        options={[
          { value: '8', label: '8 per page' },
          { value: '12', label: '12 per page' },
          { value: '20', label: '20 per page' },
        ]}
      />
      <div className="flex items-end">
        <Button type="button" variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReset}>
          Reset filters
        </Button>
      </div>
    </div>
  )
}
