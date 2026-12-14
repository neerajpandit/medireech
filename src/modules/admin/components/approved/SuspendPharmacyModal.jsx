import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'

const schema = z.object({
  reason: z.string().trim().min(10, 'Suspension reason is required'),
})

export function SuspendPharmacyModal({ open, pharmacy, onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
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
      title="Suspend pharmacy"
      description={
        pharmacy
          ? `Suspension affects reservations, inventory operations, and other platform activity for ${pharmacy.pharmacy.name}. Full suspended pharmacy management is planned for Phase 6.3.`
          : undefined
      }
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={isSubmitting} onClick={submit}>
            Suspend pharmacy
          </Button>
        </>
      }
    >
      <Input label="Suspension reason" error={errors.reason?.message} {...register('reason')} />
    </Modal>
  )
}
