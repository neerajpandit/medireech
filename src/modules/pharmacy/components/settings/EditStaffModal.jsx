import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { Select } from '../../../../components/ui/Select'
import { STAFF_MEMBER_ROLES, STAFF_ROLE_PERMISSIONS } from '../../../../constants/pharmacySettings'
import { editStaffSchema } from '../../utils/settingsSchemas'

export function EditStaffModal({ open, member, onClose, onSubmit }) {
  const form = useForm({
    resolver: zodResolver(editStaffSchema),
    values: member
      ? { name: member.name, email: member.email, mobile: member.mobile, role: member.role }
      : undefined,
  })
  const [previewRole, setPreviewRole] = useState(member?.role ?? 'STAFF')

  const close = () => {
    form.reset()
    onClose()
  }

  const submit = form.handleSubmit((values) => {
    onSubmit(values)
    close()
  })

  if (!member) return null

  return (
    <Modal
      open={open}
      title="Edit staff"
      description={`Update ${member.name}. Owners cannot edit their own role here.`}
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit}>Save changes (mock)</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Full name" error={form.formState.errors.name?.message} {...form.register('name')} />
        <Input label="Email" error={form.formState.errors.email?.message} {...form.register('email')} />
        <Input label="Mobile" error={form.formState.errors.mobile?.message} {...form.register('mobile')} />
        <Select
          label="Role"
          options={Object.entries(STAFF_MEMBER_ROLES).map(([value, config]) => ({ value, label: config.label }))}
          {...form.register('role', { onChange: (event) => setPreviewRole(event.target.value) })}
        />
        <ul className="list-disc pl-5 text-sm text-muted">
          {(STAFF_ROLE_PERMISSIONS[previewRole] ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </Modal>
  )
}
