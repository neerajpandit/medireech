import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'
import { Textarea } from '../../../../components/ui/Textarea'
import { TICKET_PRIORITY, TICKET_PRIORITY_LABELS } from '../../../../constants/supportTickets'

const assignSchema = z.object({
  toAdminId: z.string().min(1, 'Assignee is required'),
  note: z.string().optional(),
})

const replySchema = z.object({
  body: z.string().trim().min(1, 'Reply is required'),
})

const noteSchema = z.object({
  text: z.string().trim().min(1, 'Note is required'),
})

const escalateSchema = z.object({
  reason: z.string().trim().min(1, 'Reason is required'),
  priority: z.string().min(1, 'Priority is required'),
})

const resolveSchema = z.object({
  summary: z.string().trim().min(1, 'Resolution summary is required'),
})

export function AssignTicketModal({ open, onClose, onConfirm, adminOptions }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(assignSchema) })

  const submit = handleSubmit((values) => {
    onConfirm(values)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Assign ticket"
      description="Route this ticket to an active admin account."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Assign</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Select
          label="Assign to"
          error={errors.toAdminId?.message}
          options={[{ value: '', label: 'Select admin' }, ...adminOptions]}
          {...register('toAdminId')}
        />
        <Textarea label="Note (optional)" rows={2} {...register('note')} />
      </div>
    </Modal>
  )
}

export function ReplyTicketModal({ open, onClose, onConfirm }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(replySchema) })

  const submit = handleSubmit((values) => {
    onConfirm(values.body)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Public reply"
      description="Visible to the requester in production messaging."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Send reply</Button>
        </>
      }
    >
      <Textarea label="Message" rows={4} error={errors.body?.message} {...register('body')} />
    </Modal>
  )
}

export function InternalNoteModal({ open, onClose, onConfirm }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(noteSchema) })

  const submit = handleSubmit((values) => {
    onConfirm(values.text)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Internal note"
      description="Not visible to customers or pharmacies."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Save note</Button>
        </>
      }
    >
      <Textarea label="Note" rows={4} error={errors.text?.message} {...register('text')} />
    </Modal>
  )
}

export function EscalateTicketModal({ open, onClose, onConfirm, currentPriority }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(escalateSchema),
    defaultValues: { priority: currentPriority ?? TICKET_PRIORITY.HIGH },
  })

  const submit = handleSubmit((values) => {
    onConfirm(values)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Escalate ticket"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Escalate</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Select
          label="Priority"
          error={errors.priority?.message}
          options={Object.values(TICKET_PRIORITY).map((value) => ({ value, label: TICKET_PRIORITY_LABELS[value] }))}
          {...register('priority')}
        />
        <Textarea label="Reason" rows={3} error={errors.reason?.message} {...register('reason')} />
      </div>
    </Modal>
  )
}

export function ResolveTicketModal({ open, onClose, onConfirm }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resolveSchema) })

  const submit = handleSubmit((values) => {
    onConfirm(values.summary)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Resolve ticket"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Mark resolved</Button>
        </>
      }
    >
      <Textarea label="Resolution summary" rows={4} error={errors.summary?.message} {...register('summary')} />
    </Modal>
  )
}
