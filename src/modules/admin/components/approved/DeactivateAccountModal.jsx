import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'

const schema = z.object({
  reason: z.string().trim().min(5, 'Reason is required'),
})

export function DeactivateAccountModal({ open, pharmacy, onClose, onSubmit }) {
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
      title="Deactivate platform account"
      description={
        pharmacy
          ? `Verification status stays active. ${pharmacy.pharmacy.name} will not be able to use platform features while inactive.`
          : undefined
      }
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={isSubmitting} onClick={submit}>
            Deactivate account
          </Button>
        </>
      }
    >
      <Input label="Reason for deactivation" error={errors.reason?.message} {...register('reason')} />
    </Modal>
  )
}
