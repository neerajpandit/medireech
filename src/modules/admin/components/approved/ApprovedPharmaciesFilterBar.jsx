import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'

export function ApprovedPharmaciesFilterBar({
  search,
  onSearchChange,
  accountFilter,
  onAccountFilterChange,
  operatingFilter,
  onOperatingFilterChange,
  city,
  onCityChange,
  state,
  onStateChange,
  approvalPreset,
  onApprovalPresetChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  sortKey,
  onSortKeyChange,
  sortDirection,
  onSortDirectionChange,
  cityOptions,
  stateOptions,
  onReset,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
      <div className="xl:col-span-2">
        <SearchInput
          label="Search"
          placeholder="Pharmacy, registration ID, owner, email, mobile, city"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Select
        label="Account"
        value={accountFilter}
        onChange={(event) => onAccountFilterChange(event.target.value)}
        options={[
          { value: '', label: 'All approved' },
          { value: 'active', label: 'Active accounts' },
          { value: 'inactive', label: 'Inactive accounts' },
        ]}
      />
      <Select
        label="Operating status"
        value={operatingFilter}
        onChange={(event) => onOperatingFilterChange(event.target.value)}
        options={[
          { value: '', label: 'Any hours' },
          { value: 'open', label: 'Currently open' },
          { value: 'closed', label: 'Currently closed' },
        ]}
      />
      <Select
        label="Approval date"
        value={approvalPreset}
        onChange={(event) => onApprovalPresetChange(event.target.value)}
        options={[
          { value: '', label: 'Any date' },
          { value: 'last7', label: 'Last 7 days' },
          { value: 'last30', label: 'Last 30 days' },
          { value: 'last90', label: 'Last 90 days' },
          { value: 'custom', label: 'Custom range' },
        ]}
      />
      {approvalPreset === 'custom' ? (
        <>
          <Input label="From" type="date" value={customStart} onChange={(event) => onCustomStartChange(event.target.value)} />
          <Input label="To" type="date" value={customEnd} onChange={(event) => onCustomEndChange(event.target.value)} />
        </>
      ) : null}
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
        label="Sort by"
        value={sortKey}
        onChange={(event) => onSortKeyChange(event.target.value)}
        options={[
          { value: 'approvedAt', label: 'Approval date' },
          { value: 'name', label: 'Pharmacy name' },
        ]}
      />
      <Select
        label="Order"
        value={sortDirection}
        onChange={(event) => onSortDirectionChange(event.target.value)}
        options={[
          { value: 'desc', label: 'Newest / Z–A' },
          { value: 'asc', label: 'Oldest / A–Z' },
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
