import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'

const schema = z.object({
  explanation: z.string().trim().min(10, 'Explanation is required'),
})

export function RejectDocumentModal({ open, document, onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { explanation: '' },
  })

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onSubmit(values.explanation.trim())
    reset()
    onClose()
  })

  return (
    <Modal
      open={open}
      title="Reject document"
      description={document ? `Reject ${document.name} with a mandatory explanation.` : undefined}
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={isSubmitting} onClick={submit}>
            Reject document
          </Button>
        </>
      }
    >
      <Input label="Explanation" error={errors.explanation?.message} {...register('explanation')} />
    </Modal>
  )
}
