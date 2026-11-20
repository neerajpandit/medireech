import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'

export function ApplicationsFilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  datePreset,
  onDatePresetChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  city,
  onCityChange,
  state,
  onStateChange,
  docCompletion,
  onDocCompletionChange,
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
          placeholder="Pharmacy, owner, registration ID, city, email"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Select
        label="Application status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        options={[
          { value: '', label: 'All statuses' },
          { value: 'PENDING', label: 'Pending review' },
          { value: 'ACTION_REQUIRED', label: 'Action required' },
          { value: 'ACTIVE', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
        ]}
      />
      <Select
        label="Submitted"
        value={datePreset}
        onChange={(event) => onDatePresetChange(event.target.value)}
        options={[
          { value: '', label: 'Any date' },
          { value: 'today', label: 'Today' },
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
        label="Documents"
        value={docCompletion}
        onChange={(event) => onDocCompletionChange(event.target.value)}
        options={[
          { value: '', label: 'Any completion' },
          { value: 'complete', label: 'All mandatory uploaded' },
          { value: 'incomplete', label: 'Missing mandatory uploads' },
        ]}
      />
      <Select
        label="Sort by"
        value={sortKey}
        onChange={(event) => onSortKeyChange(event.target.value)}
        options={[
          { value: 'submittedAt', label: 'Submission date' },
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
