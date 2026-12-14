import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import { RESERVATION_STATUS, RESERVATION_TAB_STATUSES } from '../../../../constants/reservationStatus'

export function ReservationFilters({
  searchQuery,
  onSearchQueryChange,
  requestDate,
  onRequestDateChange,
  statusFilter,
  onStatusFilterChange,
  onReset,
}) {
  const statusOptions = RESERVATION_TAB_STATUSES.map((status) => ({
    value: status,
    label: RESERVATION_STATUS[status].label,
  }))

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <SearchInput
        label="Search"
        placeholder="Reservation ID or customer name"
        value={searchQuery}
        onChange={(event) => onSearchQueryChange(event.target.value)}
      />
      <Input
        label="Request date"
        type="date"
        value={requestDate}
        onChange={(event) => onRequestDateChange(event.target.value)}
      />
      <Select
        label="Status"
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value)}
        options={statusOptions}
      />
      <div className="flex items-end">
        <Button type="button" variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReset}>
          Reset filters
        </Button>
      </div>
    </div>
  )
}
