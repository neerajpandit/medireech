import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { ADJUSTMENT_MOVEMENT_TYPES, MOVEMENT_TYPE_LABELS } from '../../../../constants/stockMovements'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'
import { stockMovementAdjustmentSchema } from '../../utils/inventorySchemas'

const adjustmentOptions = ADJUSTMENT_MOVEMENT_TYPES.map((value) => ({
  value,
  label: MOVEMENT_TYPE_LABELS[value],
}))

export function StockAdjustmentModal({ open, batch, onClose, onConfirm, submitting = false }) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(stockMovementAdjustmentSchema),
    defaultValues: {
      movementType: 'STOCK_CORRECTION',
      direction: 'OUT',
      quantity: 1,
      reason: '',
      notes: '',
    },
  })

  const movementType = watch('movementType')

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onConfirm({
      ...values,
      direction: values.movementType === 'STOCK_CORRECTION' ? values.direction : undefined,
    })
  })

  const busy = submitting || isSubmitting

  return (
    <Modal
      open={open}
      title="Record stock adjustment"
      description={
        batch
          ? `${batch.batchNumber} — creates an append-only ledger entry and updates physical quantity.`
          : undefined
      }
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} disabled={busy} onClick={submit}>
            Review adjustment
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select
          label="Adjustment type"
          options={adjustmentOptions}
          error={errors.movementType?.message}
          {...register('movementType')}
        />
        {movementType === 'STOCK_CORRECTION' ? (
          <Select
            label="Correction direction"
            options={[
              { value: 'IN', label: 'Increase stock (IN)' },
              { value: 'OUT', label: 'Decrease stock (OUT)' },
            ]}
            error={errors.direction?.message}
            {...register('direction')}
          />
        ) : null}
        <Input
          label="Quantity"
          type="number"
          min="1"
          step="1"
          error={errors.quantity?.message}
          {...register('quantity')}
        />
        <Input
          label="Reason"
          error={errors.reason?.message}
          hint="Required. Outgoing moves cannot take reserved or quarantined units."
          {...register('reason')}
        />
        <Input label="Notes (optional)" {...register('notes')} />
      </div>
    </Modal>
  )
}
