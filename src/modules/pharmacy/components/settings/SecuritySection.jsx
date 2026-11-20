import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Input } from '../../../../components/ui/Input'
import { ROLE_LABELS } from '../../../../constants/roles'
import { formatDateTime } from '../../../../utils/format'
import { useAuth } from '../../../../hooks/useAuth'
import { passwordChangeSchema } from '../../utils/settingsSchemas'

export function SecuritySection({ accountSecurity }) {
  const user = useAuth()
  const form = useForm({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const submit = form.handleSubmit(() => {
    toast.message('Password change not connected', {
      description: 'No backend endpoint is wired in this phase. Your password was not changed.',
    })
    form.reset()
  })

  return (
    <div className="space-y-6">
      <Card title="Account overview">
        <dl className="grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <dt className="text-muted">Name</dt>
            <dd className="font-medium text-ink">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-muted">Email</dt>
            <dd className="font-medium text-ink">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-muted">Role</dt>
            <dd className="font-medium text-ink">{user ? ROLE_LABELS[user.role] : '—'}</dd>
          </div>
          <div>
            <dt className="text-muted">Account status</dt>
            <dd className="font-medium text-ink">{accountSecurity.accountStatus}</dd>
          </div>
          {accountSecurity.lastLoginAt ? (
            <div className="sm:col-span-2">
              <dt className="text-muted">Last login (mock)</dt>
              <dd className="font-medium text-ink">{formatDateTime(accountSecurity.lastLoginAt)}</dd>
            </div>
          ) : null}
        </dl>
      </Card>

      <Card title="Change password" description="Validation only — API not connected.">
        <form className="max-w-md space-y-4" onSubmit={submit}>
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={form.formState.errors.currentPassword?.message}
            {...form.register('currentPassword')}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            error={form.formState.errors.newPassword?.message}
            {...form.register('newPassword')}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={form.formState.errors.confirmPassword?.message}
            {...form.register('confirmPassword')}
          />
          <Button type="submit">Update password</Button>
        </form>
      </Card>
    </div>
  )
}
