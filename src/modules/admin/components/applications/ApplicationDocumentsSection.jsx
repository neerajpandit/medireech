import { CheckCircle2, Eye, FileWarning, MessageSquare, XCircle } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { formatDate } from '../../../../utils/format'
import { ApplicationDocStatusBadge } from './ApplicationDocStatusBadge'

export function ApplicationDocumentsSection({
  documents,
  canReview,
  onPreview,
  onVerify,
  onRequestReplacement,
  onReject,
}) {
  return (
    <Card title="Licence & documents" description="Mandatory documents must be verified before approval." padded={false}>
      <div className="divide-y divide-line">
        {documents.map((doc) => (
          <div key={doc.id} className="space-y-3 px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">
                  {doc.name}
                  {doc.mandatory ? <span className="ml-2 text-xs text-muted">(Mandatory)</span> : null}
                </p>
                <p className="text-sm text-muted">
                  {doc.type}
                  {doc.documentNumber ? ` · ${doc.documentNumber}` : ''}
                </p>
              </div>
              <ApplicationDocStatusBadge status={doc.status} />
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Submitted</dt>
                <dd className="text-ink">{doc.submittedAt ? formatDate(doc.submittedAt) : '—'}</dd>
              </div>
              <div>
                <dt className="text-muted">Expiry</dt>
                <dd className="text-ink">{doc.expiryDate ? formatDate(doc.expiryDate) : '—'}</dd>
              </div>
              {doc.reviewNote ? (
                <div className="sm:col-span-2">
                  <dt className="text-muted">Admin review notes</dt>
                  <dd className="text-ink">{doc.reviewNote}</dd>
                </div>
              ) : null}
            </dl>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Eye className="h-4 w-4" />}
                onClick={() => onPreview(doc)}
                disabled={doc.status === 'NOT_UPLOADED'}
              >
                Preview
              </Button>
              {canReview && doc.status !== 'NOT_UPLOADED' ? (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    onClick={() => onVerify(doc)}
                    disabled={doc.status === 'VERIFIED'}
                  >
                    Mark verified
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<FileWarning className="h-4 w-4" />}
                    onClick={() => onRequestReplacement(doc)}
                  >
                    Request replacement
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<XCircle className="h-4 w-4" />}
                    onClick={() => onReject(doc)}
                    disabled={doc.status === 'REJECTED'}
                  >
                    Reject document
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      {canReview ? (
        <div className="border-t border-line px-5 py-3 text-xs text-muted">
          <MessageSquare className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
          Document actions update mock state only.
        </div>
      ) : null}
    </Card>
  )
}
