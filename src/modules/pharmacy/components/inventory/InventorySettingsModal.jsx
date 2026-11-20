import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { Textarea } from '../../../../components/ui/Textarea'
import { pharmacyInventorySettingsSchema } from '../../utils/inventorySchemas'

export function InventorySettingsModal({ open, medicine, onClose, onSave, canEdit = true, saveError }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(pharmacyInventorySettingsSchema),
    defaultValues: {
      lowStockThreshold: 0,
      pharmacySku: '',
      notes: '',
      preferredSupplierId: '',
    },
  })

  useEffect(() => {
    if (!medicine) return
    reset({
      lowStockThreshold: medicine.lowStockThreshold ?? 0,
      pharmacySku: medicine.pharmacySku ?? '',
      notes: medicine.notes ?? '',
      preferredSupplierId: medicine.preferredSupplierId ?? '',
    })
  }, [medicine, reset])

  useEffect(() => {
    if (saveError) {
      setError('root', { message: saveError })
    }
  }, [saveError, setError])

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onSave(values)
  })

  return (
    <Modal
      open={open}
      title="Inventory settings"
      description={
        medicine
          ? `${medicine.name} · Catalogue attributes stay read-only. Stock quantities are changed via batches only.`
          : undefined
      }
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="primary" loading={isSubmitting} disabled={!canEdit} onClick={submit}>
            Save settings
          </Button>
        </>
      }
    >
      {!canEdit ? (
        <p className="mb-4 rounded-lg bg-surface-muted px-3 py-2 text-sm text-muted">
          Only the pharmacy owner can edit SKU, threshold, and notes.
        </p>
      ) : null}
      {errors.root?.message ? (
        <p className="mb-4 text-sm text-danger" role="alert">
          {errors.root.message}
        </p>
      ) : null}
      <div className="space-y-4">
        <Input
          label="Pharmacy SKU"
          hint="Optional internal code. Must be unique within this pharmacy."
          error={errors.pharmacySku?.message}
          disabled={!canEdit}
          {...register('pharmacySku')}
        />
        <Input
          label="Minimum stock threshold"
          type="number"
          min={0}
          error={errors.lowStockThreshold?.message}
          disabled={!canEdit}
          {...register('lowStockThreshold')}
        />
        <Textarea
          label="Internal notes"
          rows={4}
          error={errors.notes?.message}
          disabled={!canEdit}
          {...register('notes')}
        />
      </div>
    </Modal>
  )
}
