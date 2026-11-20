import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'

const schema = z.object({
  documentId: z.string().min(1, 'Select a document'),
  reason: z.string().trim().min(5, 'Reason is required'),
  instructions: z.string().trim().min(10, 'Instructions are required'),
})

export function RequestReplacementModal({ open, application, initialDocumentId = '', onClose, onSubmit }) {
  const documents = application?.documents.filter((doc) => doc.status !== 'NOT_UPLOADED') ?? []

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { documentId: initialDocumentId, reason: '', instructions: '' },
  })

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onSubmit(values.documentId, values.reason.trim(), values.instructions.trim())
    reset()
    onClose()
  })

  return (
    <Modal
      open={open}
      title="Request document replacement"
      description="The application will move to action required until the pharmacy resubmits."
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button loading={isSubmitting} onClick={submit}>
            Send request (mock)
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select
          label="Document"
          error={errors.documentId?.message}
          options={[
            { value: '', label: 'Select document' },
            ...documents.map((doc) => ({ value: doc.id, label: doc.name })),
          ]}
          {...register('documentId')}
        />
        <Input label="Reason" error={errors.reason?.message} {...register('reason')} />
        <Input
          label="Instructions for resubmission"
          hint="Required. Shown in mock review notes."
          error={errors.instructions?.message}
          {...register('instructions')}
        />
      </div>
    </Modal>
  )
}
