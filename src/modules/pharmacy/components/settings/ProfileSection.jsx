import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Input } from '../../../../components/ui/Input'
import { PHARMACY_VERIFICATION_STATUS } from '../../../../constants/pharmacySettings'
import { formatDateTime } from '../../../../utils/format'
import { profileSchema, validateLogoFile } from '../../utils/settingsSchemas'
import { StatusBadgeFromMap } from './StatusBadgeFromMap'

export function ProfileSection({ profile, verification, onSave }) {
  const [logoPreview, setLogoPreview] = useState(profile.logoPreviewUrl)
  const [logoError, setLogoError] = useState(null)
  const [savedSnapshot, setSavedSnapshot] = useState(JSON.stringify(profile))

  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  })

  const dirty =
    form.formState.isDirty ||
    JSON.stringify({ ...form.getValues(), logoPreviewUrl: logoPreview }) !== savedSnapshot

  const onLogoChange = (event) => {
    const file = event.target.files?.[0]
    const error = validateLogoFile(file)
    setLogoError(error)
    if (error || !file) return
    const url = URL.createObjectURL(file)
    setLogoPreview(url)
    form.setValue('logoFileName', file.name, { shouldDirty: true, shouldValidate: false })
  }

  const submit = form.handleSubmit((values) => {
    onSave({ ...values, logoPreviewUrl: logoPreview, logoFileName: values.logoFileName ?? profile.logoFileName })
    setSavedSnapshot(JSON.stringify({ ...values, logoPreviewUrl: logoPreview }))
    form.reset(values)
  })

  const cancel = () => {
    form.reset(profile)
    setLogoPreview(profile.logoPreviewUrl)
    setLogoError(null)
  }

  return (
    <Card title="Pharmacy profile" description="Basic pharmacy identity shown to staff and customers.">
      <div className="mb-6 rounded-lg border border-line bg-canvas px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink">Verification status</p>
            <p className="text-xs text-muted">Set by Super Admin only.</p>
          </div>
          <StatusBadgeFromMap statusMap={PHARMACY_VERIFICATION_STATUS} status={verification.status} />
        </div>
        {verification.adminFeedback ? (
          <p className="mt-2 text-sm text-muted">{verification.adminFeedback}</p>
        ) : null}
        <p className="mt-1 text-xs text-muted">Updated {formatDateTime(verification.updatedAt)}</p>
      </div>

      <form className="space-y-4" onSubmit={submit}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-line bg-surface">
            {logoPreview ? (
              <img src={logoPreview} alt="Pharmacy logo preview" className="h-full w-full object-cover" />
            ) : (
              <span className="px-2 text-center text-xs text-muted">No logo</span>
            )}
          </div>
          <div className="flex-1">
            <Input
              label="Pharmacy logo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onLogoChange}
              hint="JPEG, PNG or WebP up to 2 MB. Local preview only."
              error={logoError}
            />
          </div>
        </div>
        {profile.pharmacyType ? (
          <p className="text-sm text-muted">
            Pharmacy type: <span className="font-medium text-ink">{profile.pharmacyType}</span>
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Pharmacy name" error={form.formState.errors.pharmacyName?.message} {...form.register('pharmacyName')} />
          <Input label="Owner name" error={form.formState.errors.ownerName?.message} {...form.register('ownerName')} />
          <Input label="Registered mobile" error={form.formState.errors.mobile?.message} {...form.register('mobile')} />
          <Input label="Email address" type="email" error={form.formState.errors.email?.message} {...form.register('email')} />
          <Input
            label="Pharmacy registration number"
            error={form.formState.errors.registrationNumber?.message}
            {...form.register('registrationNumber')}
          />
          <Input label="Contact person" error={form.formState.errors.contactPerson?.message} {...form.register('contactPerson')} />
        </div>
        {dirty ? <p className="text-sm text-pending">You have unsaved profile changes.</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save changes</Button>
          <Button type="button" variant="outline" onClick={cancel} disabled={!dirty}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
