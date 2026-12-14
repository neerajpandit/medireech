import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import {
  DOSAGE_FORM,
  DOSAGE_FORM_LABELS,
  PACK_UNITS,
  PRESCRIPTION_TYPE,
  PRESCRIPTION_TYPE_LABELS,
} from '../../../../constants/medicines'

const dosageOptions = Object.values(DOSAGE_FORM).map((value) => ({
  value,
  label: DOSAGE_FORM_LABELS[value] ?? value,
}))

const prescriptionOptions = Object.values(PRESCRIPTION_TYPE).map((value) => ({
  value,
  label: PRESCRIPTION_TYPE_LABELS[value] ?? value,
}))

const packUnitOptions = PACK_UNITS.map((unit) => ({ value: unit, label: unit.replace(/_/g, ' ') }))

export function PharmacyLocalMedicineForm({ register, errors }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Use this when the medicine is not in the central catalogue. It will be saved for your pharmacy inventory only.
        You can still submit a catalogue suggestion later for platform-wide listing.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Medicine name"
          error={errors.medicineName?.message}
          className="sm:col-span-2"
          {...register('medicineName')}
        />
        <Input label="Brand name" error={errors.brandName?.message} {...register('brandName')} />
        <Input label="Generic name" error={errors.genericName?.message} {...register('genericName')} />
        <Input
          label="Composition"
          hint="Required if generic name is empty"
          error={errors.composition?.message}
          className="sm:col-span-2"
          {...register('composition')}
        />
        <Input label="Strength" placeholder="e.g. 500mg" error={errors.strength?.message} {...register('strength')} />
        <Input label="Manufacturer" error={errors.manufacturer?.message} {...register('manufacturer')} />
        <Select
          label="Dosage form"
          options={dosageOptions}
          error={errors.dosageForm?.message}
          {...register('dosageForm')}
        />
        <Select
          label="Prescription type"
          options={prescriptionOptions}
          error={errors.prescriptionType?.message}
          {...register('prescriptionType')}
        />
        <Input
          label="Pack quantity"
          type="number"
          min="1"
          step="1"
          error={errors.packQuantity?.message}
          {...register('packQuantity')}
        />
        <Select label="Pack unit" options={packUnitOptions} error={errors.packUnit?.message} {...register('packUnit')} />
      </div>
    </div>
  )
}