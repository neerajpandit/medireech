import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'
import { REJECTION_CATEGORIES } from '../../../../constants/pharmacyApplications'

const schema = z.object({
  category: z.string().min(1, 'Select a category'),
  detail: z.string().trim().min(15, 'Detailed explanation is required'),
})

export function RejectApplicationModal({ open, application, onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { category: '', detail: '' },
  })

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    onSubmit(values.category, values.detail.trim())
    reset()
    onClose()
  })

  return (
    <Modal
      open={open}
      title="Reject application"
      description={
        application
          ? `Final rejection for ${application.pharmacy.name}. This cannot be undone in the mock flow.`
          : undefined
      }
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={isSubmitting} onClick={submit}>
            Reject application
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select
          label="Rejection reason category"
          error={errors.category?.message}
          options={[{ value: '', label: 'Select category' }, ...REJECTION_CATEGORIES.map((item) => item)]}
          {...register('category')}
        />
        <Input
          label="Detailed explanation"
          hint="Mandatory. Recorded in application history."
          error={errors.detail?.message}
          {...register('detail')}
        />
      </div>
    </Modal>
  )
}
