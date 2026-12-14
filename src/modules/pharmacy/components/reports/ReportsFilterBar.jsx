import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { EXPIRY_RANGE_FILTER_OPTIONS, STOCK_STATUS_FILTER_OPTIONS } from '../../../../constants/inventoryStatus'
import { RESERVATION_TAB_STATUSES, RESERVATION_STATUS } from '../../../../constants/reservationStatus'
import { DATE_PRESETS } from '../../utils/reportCalculations'

export function ReportsFilterBar({
  datePreset,
  onDatePresetChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  reservationStatus,
  onReservationStatusChange,
  medicineName,
  onMedicineNameChange,
  medicineOptions,
  stockStatus,
  onStockStatusChange,
  expiryRange,
  onExpiryRangeChange,
  onReset,
  showReservationFilters,
  showInventoryFilters,
}) {
  const reservationStatusOptions = [
    { value: '', label: 'All reservation statuses' },
    ...RESERVATION_TAB_STATUSES.map((status) => ({
      value: status,
      label: RESERVATION_STATUS[status].label,
    })),
    { value: 'CANCELLED', label: 'Cancelled' },
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
      <Select
        label="Date range"
        value={datePreset}
        onChange={(event) => onDatePresetChange(event.target.value)}
        options={DATE_PRESETS}
      />
      {datePreset === 'custom' ? (
        <>
          <Input label="From" type="date" value={customStart} onChange={(event) => onCustomStartChange(event.target.value)} />
          <Input label="To" type="date" value={customEnd} onChange={(event) => onCustomEndChange(event.target.value)} />
        </>
      ) : null}
      {showReservationFilters ? (
        <>
          <Select
            label="Reservation status"
            value={reservationStatus}
            onChange={(event) => onReservationStatusChange(event.target.value)}
            options={reservationStatusOptions}
          />
          <Select
            label="Medicine"
            value={medicineName}
            onChange={(event) => onMedicineNameChange(event.target.value)}
            options={[{ value: '', label: 'All medicines' }, ...medicineOptions]}
          />
        </>
      ) : null}
      {showInventoryFilters ? (
        <>
          <Select
            label="Stock status"
            value={stockStatus}
            onChange={(event) => onStockStatusChange(event.target.value)}
            options={STOCK_STATUS_FILTER_OPTIONS}
          />
          <Select
            label="Expiry range"
            value={expiryRange}
            onChange={(event) => onExpiryRangeChange(event.target.value)}
            options={[
              { value: '', label: 'All expiry buckets' },
              ...EXPIRY_RANGE_FILTER_OPTIONS.slice(1),
              { value: 'expired_batches', label: 'Expired batches (report)' },
            ]}
          />
        </>
      ) : null}
      <div className="flex items-end">
        <Button type="button" variant="outline" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={onReset}>
          Reset filters
        </Button>
      </div>
    </div>
  )
}
