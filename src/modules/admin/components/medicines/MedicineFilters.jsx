import { RotateCcw } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import { DOSAGE_FORM, DOSAGE_FORM_LABELS, PRESCRIPTION_TYPE, PRESCRIPTION_TYPE_LABELS } from '../../../../constants/medicines'

export function MedicineFilters({
  search,
  onSearchChange,
  onClearSearch,
  status,
  onStatusChange,
  dosageForm,
  onDosageFormChange,
  prescriptionType,
  onPrescriptionTypeChange,
  manufacturer,
  onManufacturerChange,
  searchVisibility,
  onSearchVisibilityChange,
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
  manufacturerOptions,
  onReset,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
      <div className="xl:col-span-2">
        <SearchInput
          label="Search catalogue"
          placeholder="Name, brand, generic, composition, manufacturer, medicine ID"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {search ? (
          <Button type="button" variant="ghost" size="sm" className="mt-1" onClick={onClearSearch}>
            Clear search
          </Button>
        ) : null}
      </div>
      <Select
        label="Catalogue status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        options={[
          { value: '', label: 'All statuses' },
          { value: 'ACTIVE', label: 'Active' },
          { value: 'INACTIVE', label: 'Inactive' },
        ]}
      />
      <Select
        label="Dosage form"
        value={dosageForm}
        onChange={(event) => onDosageFormChange(event.target.value)}
        options={[
          { value: '', label: 'All forms' },
          ...Object.values(DOSAGE_FORM).map((value) => ({ value, label: DOSAGE_FORM_LABELS[value] })),
        ]}
      />
      <Select
        label="Prescription classification"
        value={prescriptionType}
        onChange={(event) => onPrescriptionTypeChange(event.target.value)}
        options={[
          { value: '', label: 'All classifications' },
          ...Object.values(PRESCRIPTION_TYPE).map((value) => ({ value, label: PRESCRIPTION_TYPE_LABELS[value] })),
        ]}
      />
      <Select
        label="Manufacturer"
        value={manufacturer}
        onChange={(event) => onManufacturerChange(event.target.value)}
        options={[{ value: '', label: 'All manufacturers' }, ...manufacturerOptions.map((value) => ({ value, label: value }))]}
      />
      <Select
        label="Customer search visibility"
        value={searchVisibility}
        onChange={(event) => onSearchVisibilityChange(event.target.value)}
        options={[
          { value: '', label: 'Any visibility' },
          { value: 'visible', label: 'Visible when active' },
          { value: 'hidden', label: 'Hidden from search' },
        ]}
      />
      <Select
        label="Created date"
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
          { value: 'createdAt', label: 'Created date' },
          { value: 'medicineName', label: 'Medicine name' },
          { value: 'brandName', label: 'Brand name' },
        ]}
      />
      <Select
        label="Sort direction"
        value={sortDirection}
        onChange={(event) => onSortDirectionChange(event.target.value)}
        options={[
          { value: 'desc', label: 'Newest / Z–A' },
          { value: 'asc', label: 'Oldest / A–Z' },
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
