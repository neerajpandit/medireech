import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { fieldClassName } from '../../../components/ui/fieldStyles'
import { ROLE_LABELS, ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { useAdminManagement } from '../context/AdminManagementProvider'

const schema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-z0-9._-]+$/, 'Use lowercase letters, numbers, dots, underscores, or hyphens'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  email: z.string().trim().email('Valid email required'),
  mobile: z.string().trim().min(10, 'Mobile number is required'),
  notes: z.string().optional(),
})

export function CreateOpsAdminPage() {
  const user = useAuth()
  const navigate = useNavigate()
  const { createOpsAdminInvitation, invitationActionBusy } = useAdminManagement()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const actor = { id: user?.id ?? user?.email, name: user?.name ?? 'Admin', role: user?.role }

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', username: '', password: '', email: '', mobile: '', notes: '' },
  })

  const values = watch()

  if (user?.role !== ROLES.SUPER_ADMIN) {
    return <Navigate to={routePaths.admin.adminManagement} replace />
  }

  const onSubmit = handleSubmit(async (payload) => {
    if (submitting || invitationActionBusy) return
    setSubmitting(true)
    const result = await createOpsAdminInvitation({ ...payload, actor })
    setSubmitting(false)
    if (result.ok) navigate(routePaths.admin.adminManagementDetail(result.adminUserId))
  })

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Invite Operations Admin"
        description="Creates an Operations Admin account that can sign in with username and password."
        actions={
          <Button variant="outline" to={routePaths.admin.adminManagement}>
            Back
          </Button>
        }
      />

      {step === 1 ? (
        <Card title="Step 1 — Admin details">
          <div className="space-y-4">
            <Input label="Full name" error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Username" error={errors.username?.message} {...register('username')} />
            <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />
            <Input label="Email" error={errors.email?.message} {...register('email')} />
            <Input label="Mobile" error={errors.mobile?.message} {...register('mobile')} />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Notes (optional)</span>
              <textarea className={fieldClassName(Boolean(errors.notes))} rows={3} {...register('notes')} />
            </label>
            <Input label="Role" value={ROLE_LABELS[ROLES.OPERATIONS_ADMIN]} readOnly disabled />
          </div>
          <Button className="mt-4" onClick={() => setStep(2)}>
            Review
          </Button>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card title="Step 2 — Confirm invitation">
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="font-medium">{values.fullName}</dd>
            </div>
            <div>
              <dt className="text-muted">Username</dt>
              <dd className="font-medium">{values.username}</dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="font-medium">{values.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Mobile</dt>
              <dd className="font-medium">{values.mobile}</dd>
            </div>
            <div>
              <dt className="text-muted">Role</dt>
              <dd className="font-medium">{ROLE_LABELS[ROLES.OPERATIONS_ADMIN]}</dd>
            </div>
          </dl>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button disabled={submitting || Boolean(invitationActionBusy)} onClick={onSubmit}>
              {submitting || invitationActionBusy ? 'Creating…' : 'Create Operations Admin'}
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
