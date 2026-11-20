import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { CustomerStatusBadge } from './CustomerStatusBadge'

const reasonSchema = z.object({
  reason: z.string().trim().min(10, 'A reason is required'),
})

export function CustomerStatusModal({ open, action, customer, onClose, onConfirm }) {
  const needsReason = action === 'restrict' || action === 'deactivate'

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: needsReason ? zodResolver(reasonSchema) : undefined,
    defaultValues: { reason: '' },
  })

  const close = () => {
    reset()
    onClose()
  }

  const titles = {
    restrict: 'Restrict customer account',
    deactivate: 'Deactivate customer account',
    reactivate: 'Reactivate customer account',
  }

  const descriptions = {
    restrict:
      'Restricted customers have limited platform access. Backend policy enforcement is required in production.',
    deactivate: 'Deactivated customers cannot use normal account features until reactivated.',
    reactivate: 'Restore normal access if the customer is eligible.',
  }

  const submit = handleSubmit((values) => {
    onConfirm(values.reason?.trim() || '')
    reset()
    onClose()
  })

  if (!customer || !action) return null

  return (
    <Modal
      open={open}
      title={titles[action]}
      description={descriptions[action]}
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant={action === 'deactivate' ? 'danger' : 'primary'} loading={isSubmitting} onClick={submit}>
            Confirm
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-sm">
        <p>
          Customer: <span className="font-medium">{customer.fullName}</span>
        </p>
        <p className="flex items-center gap-2">
          Current status: <CustomerStatusBadge status={customer.accountStatus} />
        </p>
        {needsReason ? (
          <Input label="Reason" error={errors.reason?.message} {...register('reason')} />
        ) : (
          <p className="text-muted">Confirm reactivation for this customer account.</p>
        )}
      </div>
    </Modal>
  )
}
