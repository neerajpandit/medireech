import { FileUp, X } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { usePrescriptionDraft } from '../../hooks/usePrescriptionDraft'

export function PrescriptionUploadPanel({ onContinue }) {
  const inputId = useId()
  const { meta, setFile, clear } = usePrescriptionDraft()
  const [error, setError] = useState(null)

  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface p-5">
      <h2 className="text-lg font-semibold text-ink">Upload prescription</h2>
      <p className="mt-2 text-sm text-muted">
        Use this when your doctor gave a paper or digital prescription. The file is kept in your browser until you
        continue in the MediReach customer app—there is no public prescription upload API on the server yet.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label
          htmlFor={inputId}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:bg-mint/40"
        >
          <FileUp className="h-4 w-4 text-primary" aria-hidden="true" />
          Choose file
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]
            setError(null)
            if (!file) return
            const result = setFile(file)
            if (!result.ok) setError(result.message)
            event.target.value = ''
          }}
        />
        {meta ? (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg bg-mint/60 px-3 py-2 text-sm">
            <span className="truncate">
              {meta.fileName} ({Math.ceil(meta.fileSize / 1024)} KB)
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={clear}>
              <X className="h-4 w-4" />
              Remove
            </Button>
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="mt-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {onContinue ? (
        <Button type="button" className="mt-4" size="lg" disabled={!meta} onClick={onContinue}>
          Continue to nearby pharmacies
        </Button>
      ) : null}
    </div>
  )
}