import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { cn } from '../../../../utils/cn'
import {
  DOSAGE_FORM,
  DOSAGE_FORM_LABELS,
  PACK_UNITS,
  PRESCRIPTION_TYPE,
  PRESCRIPTION_TYPE_LABELS,
  ROUTE_OF_ADMIN,
  ROUTE_OF_ADMIN_LABELS,
} from '../../../../constants/medicines'
import { fieldClassName } from '../../../../components/ui/fieldStyles'
import {
  formValuesToMedicinePayload,
  medicineFormSchema,
} from '../../utils/medicineFormSchema'
import {
  formatCompositionLine,
  formatDosageForm,
  formatPackSize,
  formatPrescriptionType,
  isCustomerSearchable,
} from '../../utils/medicineDisplay'
import { CompositionEditor } from './CompositionEditor'
import { DuplicateMedicineMatches } from './DuplicateMedicineMatches'

const steps = ['Basic information', 'Composition', 'Classification', 'Catalogue settings', 'Review']

const defaultValues = {
  medicineName: '',
  brandName: '',
  genericName: '',
  manufacturer: '',
  description: '',
  compositions: [{ ingredientName: '', strength: '', unit: 'mg' }],
  dosageForm: 'TABLET',
  routeOfAdministration: 'ORAL',
  packQuantity: '',
  packUnit: 'TABLETS',
  prescriptionType: 'OTC',
  catalogueStatus: 'ACTIVE',
  searchVisibility: true,
  internalNotes: '',
}

export function MedicineForm({ initialValues, excludeMedicineId, findDuplicates, onSubmit, onCancel, submitLabel = 'Save medicine' }) {
  const [step, setStep] = useState(0)
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false)
  const [pendingPayload, setPendingPayload] = useState(null)

  const form = useForm({
    resolver: zodResolver(medicineFormSchema),
    defaultValues: initialValues ?? defaultValues,
    values: initialValues,
  })

  const {
    register,
    control,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = form

  const { fields, append, remove } = useFieldArray({ control, name: 'compositions' })
  const values = watch()

  useEffect(() => {
    setDuplicateConfirmed(false)
  }, [values.medicineName, values.genericName, values.brandName, values.dosageForm, values.compositions])

  const duplicateMatches = useMemo(() => {
    if (!findDuplicates) return []
    const payload = formValuesToMedicinePayload(values)
    return findDuplicates(payload, excludeMedicineId)
  }, [findDuplicates, values, excludeMedicineId])

  const goNext = async () => {
    const fieldsByStep = [
      ['medicineName', 'brandName', 'genericName', 'manufacturer', 'description'],
      ['compositions'],
      ['dosageForm', 'routeOfAdministration', 'packQuantity', 'packUnit', 'prescriptionType'],
      ['catalogueStatus', 'searchVisibility', 'internalNotes'],
    ]
    const valid = await trigger(fieldsByStep[step])
    if (valid) setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  const save = handleSubmit((formValues) => {
    const payload = formValuesToMedicinePayload(formValues)
    if (duplicateMatches.length && !duplicateConfirmed && !excludeMedicineId) {
      setPendingPayload(payload)
      setStep(steps.length - 1)
      return
    }
    onSubmit(payload)
  })

  const confirmDespiteDuplicates = () => {
    setDuplicateConfirmed(true)
    if (pendingPayload) onSubmit(pendingPayload)
    else save()
  }

  const previewPayload = formValuesToMedicinePayload(values)
  const searchable = isCustomerSearchable(previewPayload)

  return (
    <form className="space-y-6" onSubmit={save}>
      <div className="flex flex-wrap gap-2">
        {steps.map((label, index) => (
          <button
            key={label}
            type="button"
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium',
              index === step ? 'bg-primary text-white' : 'bg-canvas text-muted',
            )}
            onClick={() => setStep(index)}
          >
            {index + 1}. {label}
          </button>
        ))}
      </div>

      {step === 0 ? (
        <Card title="Basic information">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Medicine name" error={errors.medicineName?.message} {...register('medicineName')} />
            <Input label="Brand name" error={errors.brandName?.message} {...register('brandName')} />
            <Input label="Generic name" error={errors.genericName?.message} {...register('genericName')} />
            <Input label="Manufacturer" error={errors.manufacturer?.message} {...register('manufacturer')} />
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="description" className="block text-sm font-medium text-ink">
                Description
              </label>
              <textarea id="description" className={fieldClassName(Boolean(errors.description))} rows={3} {...register('description')} />
            </div>
          </div>
        </Card>
      ) : null}

      {step === 1 ? (
        <Card title="Composition" description="At least one active ingredient is required.">
          <CompositionEditor
            fields={fields}
            register={register}
            errors={errors}
            onAdd={() => append({ ingredientName: '', strength: '', unit: 'mg' })}
            onRemove={remove}
          />
        </Card>
      ) : null}

      {step === 2 ? (
        <Card title="Classification">
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Dosage form"
              options={Object.values(DOSAGE_FORM).map((value) => ({ value, label: DOSAGE_FORM_LABELS[value] }))}
              error={errors.dosageForm?.message}
              {...register('dosageForm')}
            />
            <Select
              label="Route of administration"
              options={Object.values(ROUTE_OF_ADMIN).map((value) => ({ value, label: ROUTE_OF_ADMIN_LABELS[value] }))}
              error={errors.routeOfAdministration?.message}
              {...register('routeOfAdministration')}
            />
            <Input label="Pack size quantity" type="number" error={errors.packQuantity?.message} {...register('packQuantity')} />
            <Select
              label="Pack size unit"
              options={PACK_UNITS.map((value) => ({ value, label: value }))}
              error={errors.packUnit?.message}
              {...register('packUnit')}
            />
            <Select
              label="Prescription classification"
              options={Object.values(PRESCRIPTION_TYPE).map((value) => ({ value, label: PRESCRIPTION_TYPE_LABELS[value] }))}
              error={errors.prescriptionType?.message}
              {...register('prescriptionType')}
            />
          </div>
          <p className="mt-3 text-xs text-muted">
            Scheduled drug classification is a placeholder only and must be validated against regulatory data in production.
          </p>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card title="Catalogue settings">
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Catalogue status"
              options={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' },
              ]}
              error={errors.catalogueStatus?.message}
              {...register('catalogueStatus')}
            />
            <label className="flex items-center gap-2 pt-7 text-sm text-ink">
              <input type="checkbox" className="h-4 w-4 rounded border-border" {...register('searchVisibility')} />
              Enable customer search visibility
            </label>
            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="internalNotes" className="block text-sm font-medium text-ink">
                Internal notes
              </label>
              <textarea id="internalNotes" className={fieldClassName(false)} rows={3} {...register('internalNotes')} />
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            Search visibility is independent of status, but inactive medicines are never customer-searchable.
          </p>
        </Card>
      ) : null}

      {step === 4 ? (
        <Card title="Review" description="Confirm catalogue details before saving.">
          <DuplicateMedicineMatches matches={duplicateMatches} />
          <dl className="mt-4 grid gap-2 text-sm md:grid-cols-2">
            <div><dt className="text-muted">Medicine name</dt><dd className="font-medium">{previewPayload.medicineName}</dd></div>
            <div><dt className="text-muted">Brand</dt><dd>{previewPayload.brandName || '—'}</dd></div>
            <div><dt className="text-muted">Generic</dt><dd>{previewPayload.genericName}</dd></div>
            <div><dt className="text-muted">Manufacturer</dt><dd>{previewPayload.manufacturer || '—'}</dd></div>
            <div className="md:col-span-2"><dt className="text-muted">Composition</dt><dd>{formatCompositionLine(previewPayload.compositions)}</dd></div>
            <div><dt className="text-muted">Dosage form</dt><dd>{formatDosageForm(previewPayload.dosageForm)}</dd></div>
            <div><dt className="text-muted">Pack size</dt><dd>{formatPackSize(previewPayload.packSize)}</dd></div>
            <div><dt className="text-muted">Prescription</dt><dd>{formatPrescriptionType(previewPayload.prescriptionType)}</dd></div>
            <div><dt className="text-muted">Catalogue status</dt><dd>{previewPayload.catalogueStatus}</dd></div>
            <div><dt className="text-muted">Customer searchable</dt><dd>{searchable ? 'Yes' : 'No'}</dd></div>
          </dl>
          {duplicateMatches.length && !duplicateConfirmed && !excludeMedicineId ? (
            <div className="mt-4 rounded-lg border border-border bg-canvas p-3 text-sm">
              <p className="font-medium">Confirm distinct medicine</p>
              <p className="text-muted">Possible duplicates were found. Confirm this is a distinct catalogue entry.</p>
              <Button type="button" className="mt-2" onClick={confirmDespiteDuplicates}>
                Confirm and save
              </Button>
            </div>
          ) : null}
        </Card>
      ) : null}

      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <div className="flex gap-2">
          {step > 0 ? (
            <Button type="button" variant="outline" onClick={() => setStep((current) => current - 1)}>
              Back
            </Button>
          ) : null}
          {step < steps.length - 1 ? (
            <Button type="button" onClick={goNext}>
              Continue
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                (duplicateMatches.length > 0 && !duplicateConfirmed && !excludeMedicineId)
              }
            >
              {submitLabel}
            </Button>
          )}
        </div>
      </div>
    </form>
  )
}
