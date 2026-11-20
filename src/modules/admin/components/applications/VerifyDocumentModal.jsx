import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'

const schema = z.object({
  reviewNote: z.string().trim().optional(),
})

export function VerifyDocumentModal({ open, document, onClose, onConfirm }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { reviewNote: '' },
  })

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onConfirm(values.reviewNote?.trim() || '')
    reset()
    onClose()
  })

  return (
    <Modal
      open={open}
      title="Mark document verified"
      description={document ? `Confirm verification for ${document.name}. Mock state only.` : undefined}
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button loading={isSubmitting} onClick={submit}>
            Mark verified
          </Button>
        </>
      }
    >
      <Input
        label="Review note (optional)"
        hint="Visible to other admins in the mock review history."
        {...register('reviewNote')}
      />
    </Modal>
  )
}
