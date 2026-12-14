import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import {
  DOSAGE_FORM,
  DOSAGE_FORM_LABELS,
  PACK_UNITS,
  PRESCRIPTION_TYPE,
  PRESCRIPTION_TYPE_LABELS,
  ROUTE_OF_ADMIN,
  ROUTE_OF_ADMIN_LABELS,
} from '../../../constants/medicines'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { fieldClassName } from '../../../components/ui/fieldStyles'
import { CompositionEditor } from '../../admin/components/medicines/CompositionEditor'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { resolvePharmacyIdForUser } from '../../admin/utils/pharmacyUser'
import { formValuesToMedicinePayload, suggestionFormSchema } from '../../admin/utils/medicineFormSchema'
import { formatCompositionLine, formatDosageForm, formatPackSize, formatPrescriptionType } from '../../admin/utils/medicineDisplay'

const PHARMACY_NAMES = {
  pharm_greenleaf: 'Greenleaf Pharmacy',
  pharm_coastal: 'Coastal Care Pharmacy',
  pharm_peak: 'PeakMed Pharmacy',
  pharm_lumen: 'Lumen Pharma',
  pharm_bay: 'Bayview Pharmacy',
  pharm_valley: 'Valley Chemists',
}

export function SubmitMedicineSuggestionPage() {
  const navigate = useNavigate()
  const user = useAuth()
  const pharmacyId = resolvePharmacyIdForUser(user)
  const { submitSuggestion } = useMedicineCatalogue()

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(suggestionFormSchema),
    defaultValues: {
      medicineName: '',
      brandName: '',
      genericName: '',
      manufacturer: '',
      compositions: [{ ingredientName: '', strength: '', unit: 'mg' }],
      dosageForm: 'TABLET',
      routeOfAdministration: 'ORAL',
      packQuantity: '',
      packUnit: 'TABLETS',
      prescriptionType: 'OTC',
      additionalNotes: '',
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'compositions' })
  const [step, setStep] = useState(0)
  const values = watch()

  const onSubmit = handleSubmit((formValues) => {
    const payload = formValuesToMedicinePayload({ ...formValues, catalogueStatus: 'ACTIVE', searchVisibility: false })
    submitSuggestion({
      pharmacyId,
      pharmacyName: PHARMACY_NAMES[pharmacyId] ?? 'Pharmacy',
      submittedBy: user?.name ?? 'Pharmacy owner',
      payload: {
        medicineName: payload.medicineName,
        brandName: payload.brandName,
        genericName: payload.genericName,
        manufacturer: payload.manufacturer,
        compositions: payload.compositions,
        dosageForm: payload.dosageForm,
        routeOfAdministration: payload.routeOfAdministration,
        packSize: payload.packSize,
        prescriptionType: payload.prescriptionType,
        additionalNotes: formValues.additionalNotes.trim(),
      },
    })
    navigate(routePaths.pharmacy.medicineSuggestions)
  })

  const preview = formValuesToMedicinePayload({ ...values, catalogueStatus: 'ACTIVE', searchVisibility: false })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submit medicine suggestion"
        description="Suggest a medicine missing from the official catalogue. Super Admin must approve before it can be used in inventory."
        actions={<Button variant="outline" to={routePaths.pharmacy.medicineSuggestions}>Cancel</Button>}
      />

      <form className="space-y-6" onSubmit={onSubmit}>
        {step === 0 ? (
          <>
            <Card title="Basic information">
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Medicine name" error={errors.medicineName?.message} {...register('medicineName')} />
                <Input label="Brand name" error={errors.brandName?.message} {...register('brandName')} />
                <Input label="Generic name" error={errors.genericName?.message} {...register('genericName')} />
                <Input label="Manufacturer" error={errors.manufacturer?.message} {...register('manufacturer')} />
              </div>
            </Card>
            <Card title="Composition">
              <CompositionEditor
                fields={fields}
                register={register}
                errors={errors}
                onAdd={() => append({ ingredientName: '', strength: '', unit: 'mg' })}
                onRemove={remove}
              />
            </Card>
            <Card title="Classification">
              <div className="grid gap-4 md:grid-cols-2">
                <Select
                  label="Dosage form"
                  options={Object.values(DOSAGE_FORM).map((value) => ({ value, label: DOSAGE_FORM_LABELS[value] }))}
                  {...register('dosageForm')}
                />
                <Select
                  label="Route"
                  options={Object.values(ROUTE_OF_ADMIN).map((value) => ({ value, label: ROUTE_OF_ADMIN_LABELS[value] }))}
                  {...register('routeOfAdministration')}
                />
                <Input label="Pack quantity" type="number" error={errors.packQuantity?.message} {...register('packQuantity')} />
                <Select label="Pack unit" options={PACK_UNITS.map((value) => ({ value, label: value }))} {...register('packUnit')} />
                <Select
                  label="Prescription type"
                  options={Object.values(PRESCRIPTION_TYPE).map((value) => ({ value, label: PRESCRIPTION_TYPE_LABELS[value] }))}
                  {...register('prescriptionType')}
                />
              </div>
            </Card>
            <Card title="Additional information">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-ink">Why is this medicine missing?</span>
                <textarea className={fieldClassName(Boolean(errors.additionalNotes))} rows={4} {...register('additionalNotes')} />
                {errors.additionalNotes ? <span className="text-sm text-danger">{errors.additionalNotes.message}</span> : null}
              </label>
            </Card>
            <Button type="button" onClick={() => setStep(1)}>
              Review submission
            </Button>
          </>
        ) : (
          <Card title="Review summary">
            <dl className="grid gap-2 text-sm md:grid-cols-2">
              <div><dt className="text-muted">Medicine</dt><dd className="font-medium">{preview.medicineName}</dd></div>
              <div><dt className="text-muted">Generic</dt><dd>{preview.genericName}</dd></div>
              <div className="md:col-span-2"><dt className="text-muted">Composition</dt><dd>{formatCompositionLine(preview.compositions)}</dd></div>
              <div><dt className="text-muted">Dosage form</dt><dd>{formatDosageForm(preview.dosageForm)}</dd></div>
              <div><dt className="text-muted">Pack</dt><dd>{formatPackSize(preview.packSize)}</dd></div>
              <div><dt className="text-muted">Prescription</dt><dd>{formatPrescriptionType(preview.prescriptionType)}</dd></div>
            </dl>
            <div className="mt-4 flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                Submit suggestion
              </Button>
            </div>
          </Card>
        )}
      </form>
    </div>
  )
}
