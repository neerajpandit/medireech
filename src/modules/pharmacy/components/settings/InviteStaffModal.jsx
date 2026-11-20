import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'
import { STAFF_MEMBER_ROLES, STAFF_ROLE_PERMISSIONS } from '../../../../constants/pharmacySettings'
import { inviteStaffSchema } from '../../utils/settingsSchemas'

export function InviteStaffModal({ open, onClose, onSubmit }) {
  const form = useForm({
    resolver: zodResolver(inviteStaffSchema),
    defaultValues: { name: '', username: '', password: '', email: '', mobile: '', role: 'PHARMACIST' },
  })

  const [previewRole, setPreviewRole] = useState('PHARMACIST')

  const close = () => {
    form.reset()
    onClose()
  }

  const submit = form.handleSubmit((values) => {
    onSubmit(values)
    form.reset()
    onClose()
  })

  return (
    <Modal
      open={open}
      title="Invite staff"
      description="Creates a pharmacy staff login. Share the username and password with the team member."
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit}>Create staff account</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Full name" error={form.formState.errors.name?.message} {...form.register('name')} />
        <Input label="Username" error={form.formState.errors.username?.message} {...form.register('username')} />
        <Input label="Password" type="password" error={form.formState.errors.password?.message} {...form.register('password')} />
        <Input label="Email" type="email" error={form.formState.errors.email?.message} {...form.register('email')} />
        <Input label="Mobile number" error={form.formState.errors.mobile?.message} {...form.register('mobile')} />
        <Select
          label="Role"
          options={Object.entries(STAFF_MEMBER_ROLES).map(([value, config]) => ({
            value,
            label: config.label,
          }))}
          error={form.formState.errors.role?.message}
          {...form.register('role', { onChange: (event) => setPreviewRole(event.target.value) })}
        />
        <div className="rounded-lg bg-canvas px-3 py-2 text-sm text-muted">
          <p className="font-medium text-ink">Role permissions</p>
          <ul className="mt-1 list-disc pl-5">
            {(STAFF_ROLE_PERMISSIONS[previewRole] ?? []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  )
}
