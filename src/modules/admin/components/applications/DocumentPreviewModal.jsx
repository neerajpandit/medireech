import { FileImage, FileText } from 'lucide-react'
import { Modal } from '../../../../components/ui/Modal'
import { Button } from '../../../../components/ui/Button'

export function DocumentPreviewModal({ open, document, onClose }) {
  const isImage = document?.previewType === 'image'
  const Icon = isImage ? FileImage : FileText

  return (
    <Modal
      open={open}
      title={document ? document.name : 'Document preview'}
      description="Mock preview only. Private documents are not loaded from a server in this phase."
      onClose={onClose}
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      {document ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            File: <span className="text-ink">{document.previewLabel ?? '—'}</span>
          </p>
          <div className="flex min-h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-line bg-canvas px-6 py-10 text-center">
            <Icon className="h-12 w-12 text-primary" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-ink">
              {document.status === 'NOT_UPLOADED' ? 'Document not uploaded' : 'Preview placeholder'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted">
              {document.status === 'NOT_UPLOADED'
                ? 'The applicant has not submitted this file yet.'
                : `Simulated ${isImage ? 'image' : 'PDF'} preview for ${document.previewLabel}.`}
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
