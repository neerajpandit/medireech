import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../../components/ui/Button'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'
import { fieldClassName } from '../../../../components/ui/fieldStyles'
import {
  ISSUE_CATEGORY,
  ISSUE_CATEGORY_LABELS,
  ISSUE_PRIORITY,
  ISSUE_PRIORITY_LABELS,
} from '../../../../constants/reservationInvestigations'

const flagSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  priority: z.string().min(1, 'Priority is required'),
  description: z.string().trim().min(1, 'Description is required'),
  context: z.string().optional(),
})

const noteSchema = z.object({
  text: z.string().trim().min(1, 'Note is required'),
})

const escalateSchema = z.object({
  reason: z.string().trim().min(1, 'Reason is required'),
  priority: z.string().min(1, 'Priority is required'),
  context: z.string().optional(),
})

const resolveSchema = z.object({
  summary: z.string().trim().min(1, 'Resolution summary is required'),
})

export function FlagIssueModal({ open, onClose, onConfirm, duplicateError }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(flagSchema) })

  const submit = handleSubmit((values) => {
    onConfirm(values)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Flag issue"
      description="Creates an admin investigation only. Reservation lifecycle is not changed."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Flag investigation</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Select
          label="Issue category"
          error={errors.category?.message}
          options={Object.values(ISSUE_CATEGORY).map((value) => ({ value, label: ISSUE_CATEGORY_LABELS[value] }))}
          {...register('category')}
        />
        <Select
          label="Priority"
          error={errors.priority?.message}
          options={Object.values(ISSUE_PRIORITY).map((value) => ({ value, label: ISSUE_PRIORITY_LABELS[value] }))}
          {...register('priority')}
        />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Issue description</span>
          <textarea className={fieldClassName(Boolean(errors.description))} rows={3} {...register('description')} />
          {errors.description ? <span className="text-sm text-danger">{errors.description.message}</span> : null}
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Internal context (optional)</span>
          <textarea className={fieldClassName(false)} rows={2} {...register('context')} />
        </label>
        {duplicateError ? <p className="text-sm text-danger">{duplicateError}</p> : null}
      </div>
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
      title="Add internal note"
      description="Internal only — not visible to customers or pharmacies."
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
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Note</span>
        <textarea className={fieldClassName(Boolean(errors.text))} rows={4} {...register('text')} />
        {errors.text ? <span className="text-sm text-danger">{errors.text.message}</span> : null}
      </label>
    </Modal>
  )
}

export function EscalateModal({ open, onClose, onConfirm, currentPriority }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(escalateSchema),
    defaultValues: { priority: currentPriority ?? 'HIGH' },
  })

  const submit = handleSubmit((values) => {
    onConfirm(values)
    reset()
  })

  return (
    <Modal
      open={open}
      title="Escalate investigation"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={submit}>
            Escalate
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Escalation reason</span>
          <textarea className={fieldClassName(Boolean(errors.reason))} rows={3} {...register('reason')} />
          {errors.reason ? <span className="text-sm text-danger">{errors.reason.message}</span> : null}
        </label>
        <Select
          label="Escalation priority"
          error={errors.priority?.message}
          options={Object.values(ISSUE_PRIORITY).map((value) => ({ value, label: ISSUE_PRIORITY_LABELS[value] }))}
          {...register('priority')}
        />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-ink">Additional context (optional)</span>
          <textarea className={fieldClassName(false)} rows={2} {...register('context')} />
        </label>
      </div>
    </Modal>
  )
}

export function ResolveInvestigationModal({ open, onClose, onConfirm }) {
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
      title="Resolve investigation"
      description="Closes the admin investigation only. Reservation status, stock and pharmacy decisions are unchanged."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Resolve</Button>
        </>
      }
    >
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Resolution summary</span>
        <textarea className={fieldClassName(Boolean(errors.summary))} rows={4} {...register('summary')} />
        {errors.summary ? <span className="text-sm text-danger">{errors.summary.message}</span> : null}
      </label>
    </Modal>
  )
}
