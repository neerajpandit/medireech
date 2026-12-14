import { Button } from '../../../../components/ui/Button'
import { Modal } from '../../../../components/ui/Modal'
import { getDocumentCompletion, getMandatoryDocuments } from '../../utils/applicationQueries'

export function ApproveApplicationModal({ open, application, onClose, onConfirm }) {
  if (!application) return null

  const mandatory = getMandatoryDocuments(application)
  const verifiedCount = mandatory.filter((doc) => doc.status === 'VERIFIED').length
  const completion = getDocumentCompletion(application)

  return (
    <Modal
      open={open}
      title="Approve pharmacy application"
      description="Documents are optional. Approving makes the pharmacy active on the platform."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>
            Approve application
          </Button>
        </>
      }
    >
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="text-muted">Pharmacy</dt>
          <dd className="font-medium text-ink">{application.pharmacy.name}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="text-muted">Registration ID</dt>
          <dd className="text-ink">{application.registrationId}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="text-muted">Owner</dt>
          <dd className="text-ink">{application.owner.fullName}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Document verification</dt>
          <dd className="text-ink">
            {verifiedCount}/{mandatory.length} mandatory verified ({completion.uploaded}/{completion.total} uploaded)
          </dd>
        </div>
      </dl>
    </Modal>
  )
}
