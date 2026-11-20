import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Modal } from '../../../../components/ui/Modal'
import { fieldClassName } from '../../../../components/ui/fieldStyles'
import { DuplicateMedicineMatches } from './DuplicateMedicineMatches'
import { formatCompositionLine } from '../../utils/medicineDisplay'

const messageSchema = z.object({
  message: z.string().trim().min(1, 'Message is required'),
})

export function SuggestionInfoModal({ open, onClose, onConfirm }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(messageSchema), defaultValues: { message: '' } })

  const submit = handleSubmit((values) => {
    onConfirm(values.message)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Request additional information"
      description="The pharmacy will be able to respond and resubmit for review."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Send request</Button>
        </>
      }
    >
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Admin message</span>
        <textarea className={fieldClassName(Boolean(errors.message))} rows={4} {...register('message')} />
        {errors.message ? <span className="text-sm text-danger">{errors.message.message}</span> : null}
      </label>
    </Modal>
  )
}

export function SuggestionRejectModal({ open, onClose, onConfirm }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(messageSchema), defaultValues: { message: '' } })

  const submit = handleSubmit((values) => {
    onConfirm(values.message)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Reject suggestion"
      description="Provide a reason. The suggestion record and history are preserved."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={submit}>
            Reject suggestion
          </Button>
        </>
      }
    >
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Rejection reason</span>
        <textarea className={fieldClassName(Boolean(errors.message))} rows={4} {...register('message')} />
        {errors.message ? <span className="text-sm text-danger">{errors.message.message}</span> : null}
      </label>
    </Modal>
  )
}

export function SuggestionApproveModal({
  open,
  suggestion,
  duplicateMatches,
  linkToMedicineId,
  onSelectLink,
  onClearLink,
  catalogueStatus,
  onCatalogueStatusChange,
  searchVisibility,
  onSearchVisibilityChange,
  onClose,
  onConfirm,
}) {
  if (!suggestion) return null

  return (
    <Modal
      open={open}
      title="Approve suggestion"
      description="Review catalogue fields, check duplicates, then approve or link to an existing medicine."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() =>
              onConfirm({
                linkToMedicineId,
                medicinePayload: linkToMedicineId
                  ? null
                  : {
                      medicineName: suggestion.medicineName,
                      brandName: suggestion.brandName,
                      genericName: suggestion.genericName,
                      manufacturer: suggestion.manufacturer,
                      description: '',
                      compositions: suggestion.compositions,
                      dosageForm: suggestion.dosageForm,
                      routeOfAdministration: suggestion.routeOfAdministration,
                      packSize: suggestion.packSize,
                      prescriptionType: suggestion.prescriptionType,
                      catalogueStatus,
                      searchVisibility,
                      internalNotes: `Approved from suggestion ${suggestion.id}.`,
                    },
              })
            }
          >
            Confirm approval
          </Button>
        </>
      }
    >
      <dl className="grid gap-2 text-sm">
        <div><dt className="text-muted">Medicine</dt><dd className="font-medium">{suggestion.medicineName}</dd></div>
        <div><dt className="text-muted">Composition</dt><dd>{formatCompositionLine(suggestion.compositions)}</dd></div>
        <div><dt className="text-muted">Pharmacy</dt><dd>{suggestion.pharmacyName}</dd></div>
      </dl>
      <DuplicateMedicineMatches matches={duplicateMatches} onSelectLink={onSelectLink} />
      {linkToMedicineId ? (
        <p className="mt-3 text-sm">
          Linking to existing medicine <span className="font-medium">{linkToMedicineId}</span>.{' '}
          <button type="button" className="text-primary hover:underline" onClick={onClearLink}>
            Create new instead
          </button>
        </p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block font-medium">Catalogue status</span>
            <select
              className={fieldClassName(false)}
              value={catalogueStatus}
              onChange={(event) => onCatalogueStatusChange(event.target.value)}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
          <label className="flex items-center gap-2 pt-6 text-sm">
            <input
              type="checkbox"
              checked={searchVisibility}
              onChange={(event) => onSearchVisibilityChange(event.target.checked)}
            />
            Customer search visibility
          </label>
          <p className="md:col-span-2 text-xs text-muted">
            Search visibility is not enabled automatically. Inactive medicines are never customer-searchable.
          </p>
        </div>
      )}
    </Modal>
  )
}
