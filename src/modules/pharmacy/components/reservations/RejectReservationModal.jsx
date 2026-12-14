import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'

const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, 'Enter at least 10 characters explaining the rejection'),
})

export function RejectReservationModal({ open, reservation, onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: '' },
  })

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onSubmit(values.reason.trim())
    reset()
    onClose()
  })

  return (
    <Modal
      open={open}
      title="Reject reservation"
      description={
        reservation
          ? `Mock UI only — ${reservation.code} will not be updated until the API is connected.`
          : undefined
      }
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={isSubmitting} onClick={submit}>
            Reject (mock)
          </Button>
        </>
      }
    >
      <Input
        label="Rejection reason"
        hint="Required. This is stored only in the mock flow for now."
        error={errors.reason?.message}
        {...register('reason')}
      />
    </Modal>
  )
}
