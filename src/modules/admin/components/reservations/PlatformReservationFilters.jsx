import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import {
  INVESTIGATION_STATUS_LABELS,
  ISSUE_PRIORITY_LABELS,
} from '../../../../constants/reservationInvestigations'
import { RESERVATION_TAB_STATUSES, RESERVATION_STATUS } from '../../../../constants/reservationStatus'

export function PlatformReservationFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  investigationStatus,
  onInvestigationStatusChange,
  priority,
  onPriorityChange,
  pharmacyId,
  onPharmacyChange,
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
  pageSize,
  onPageSizeChange,
  pharmacyOptions,
  cityOptions,
  stateOptions,
  onReset,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
      <div className="xl:col-span-2">
        <SearchInput
          label="Search reservations"
          placeholder="Reservation ID, customer, pharmacy, medicine"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Select
        label="Reservation status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        options={[
          { value: '', label: 'All lifecycle statuses' },
          ...RESERVATION_TAB_STATUSES.map((value) => ({
            value,
            label: RESERVATION_STATUS[value]?.label ?? value,
          })),
          { value: 'CANCELLED', label: 'Cancelled' },
        ]}
      />
      <Select
        label="Investigation status"
        value={investigationStatus}
        onChange={(event) => onInvestigationStatusChange(event.target.value)}
        options={[
          { value: '', label: 'Any investigation status' },
          ...Object.entries(INVESTIGATION_STATUS_LABELS).map(([value, label]) => ({ value, label })),
        ]}
      />
      <Select
        label="Issue priority"
        value={priority}
        onChange={(event) => onPriorityChange(event.target.value)}
        options={[
          { value: '', label: 'Any priority' },
          ...Object.entries(ISSUE_PRIORITY_LABELS).map(([value, label]) => ({ value, label })),
        ]}
      />
      <Select
        label="Pharmacy"
        value={pharmacyId}
        onChange={(event) => onPharmacyChange(event.target.value)}
        options={[{ value: '', label: 'All pharmacies' }, ...pharmacyOptions]}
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
        label="Requested date"
        value={datePreset}
        onChange={(event) => onDatePresetChange(event.target.value)}
        options={[
          { value: '', label: 'All time (metrics use same range when set)' },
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
          { value: 'newest', label: 'Newest first' },
          { value: 'oldest', label: 'Oldest first' },
          { value: 'pending_longest', label: 'Longest pending first' },
          { value: 'slow_response', label: 'Slowest pharmacy response' },
          { value: 'priority', label: 'Highest investigation priority' },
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
