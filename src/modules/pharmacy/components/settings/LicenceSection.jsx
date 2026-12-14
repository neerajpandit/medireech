import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Input } from '../../../../components/ui/Input'
import { DOCUMENT_STATUS } from '../../../../constants/pharmacySettings'
import { licenceMetaSchema, validateDocumentFile } from '../../utils/settingsSchemas'
import { StatusBadgeFromMap } from './StatusBadgeFromMap'

export function LicenceSection({ licence, onSaveMeta, onLicenceFile, onAdditionalFile }) {
  const form = useForm({ resolver: zodResolver(licenceMetaSchema), defaultValues: licence })
  const [licenceFileError, setLicenceFileError] = useState(null)

  useEffect(() => {
    form.reset({
      licenceNumber: licence.licenceNumber,
      licenceType: licence.licenceType,
      issuingAuthority: licence.issuingAuthority,
      issueDate: licence.issueDate,
      expiryDate: licence.expiryDate,
    })
  }, [licence, form])

  const submit = form.handleSubmit(onSaveMeta)

  const handleLicenceUpload = (event) => {
    const file = event.target.files?.[0]
    const error = validateDocumentFile(file)
    setLicenceFileError(error)
    if (error || !file) return
    onLicenceFile(file.name)
  }

  return (
    <div className="space-y-6">
      <Card title="Licence details" description="Super Admin verifies documents. Owners can submit or replace files.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <Input label="Licence number" error={form.formState.errors.licenceNumber?.message} {...form.register('licenceNumber')} />
          <Input label="Licence type" error={form.formState.errors.licenceType?.message} {...form.register('licenceType')} />
          <Input
            label="Issuing authority"
            className="sm:col-span-2"
            error={form.formState.errors.issuingAuthority?.message}
            {...form.register('issuingAuthority')}
          />
          <Input label="Issue date" type="date" error={form.formState.errors.issueDate?.message} {...form.register('issueDate')} />
          <Input label="Expiry date" type="date" error={form.formState.errors.expiryDate?.message} {...form.register('expiryDate')} />
          <div className="sm:col-span-2">
            <Button type="submit">Save licence details</Button>
          </div>
        </form>
      </Card>

      <Card title="Licence document">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-medium text-ink">{licence.licenceDocument.fileName ?? 'No file selected'}</p>
            <p className="text-sm text-muted">Private document — not exposed via public URL in this mock UI.</p>
          </div>
          <StatusBadgeFromMap statusMap={DOCUMENT_STATUS} status={licence.licenceDocument.status} />
        </div>
        {licence.licenceDocument.adminFeedback ? (
          <p className="mt-2 text-sm text-muted">{licence.licenceDocument.adminFeedback}</p>
        ) : null}
        <Input
          className="mt-4"
          label="Replace licence document"
          type="file"
          accept=".pdf,image/jpeg,image/png"
          onChange={handleLicenceUpload}
          error={licenceFileError}
          hint="PDF or image up to 5 MB. Submits as pending review."
        />
      </Card>

      <Card title="Additional verification documents">
        <ul className="space-y-4">
          {licence.additionalDocuments.map((doc) => (
            <li key={doc.id} className="rounded-lg border border-line px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-ink">{doc.label}</p>
                <StatusBadgeFromMap statusMap={DOCUMENT_STATUS} status={doc.status} />
              </div>
              <p className="text-sm text-muted">{doc.fileName ?? 'Not uploaded'}</p>
              {doc.adminFeedback ? <p className="mt-1 text-sm text-muted">{doc.adminFeedback}</p> : null}
              <Input
                className="mt-3"
                label="Upload or replace"
                type="file"
                accept=".pdf,image/jpeg,image/png"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  const error = validateDocumentFile(file)
                  if (error || !file) return
                  onAdditionalFile(doc.id, file.name)
                }}
              />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
