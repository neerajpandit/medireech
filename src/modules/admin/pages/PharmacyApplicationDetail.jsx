import { ArrowLeft, Ban, CheckCircle2, FileWarning } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useMatches, useParams } from 'react-router-dom'
import { PageFallback } from '../../../components/layout/PageFallback'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ROLES } from '../../../constants/roles'
import { REJECTION_CATEGORIES } from '../../../constants/pharmacyApplications'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { MapPlaceholder } from '../../pharmacy/components/settings/MapPlaceholder'
import { ApplicationDocumentsSection } from '../components/applications/ApplicationDocumentsSection'
import { ApplicationHistoryTimeline } from '../components/applications/ApplicationHistoryTimeline'
import { ApplicationStatusBadge } from '../components/applications/ApplicationStatusBadge'
import { ApproveApplicationModal } from '../components/applications/ApproveApplicationModal'
import { DocumentPreviewModal } from '../components/applications/DocumentPreviewModal'
import { RejectApplicationModal } from '../components/applications/RejectApplicationModal'
import { RejectDocumentModal } from '../components/applications/RejectDocumentModal'
import { RequestReplacementModal } from '../components/applications/RequestReplacementModal'
import { VerifyDocumentModal } from '../components/applications/VerifyDocumentModal'
import { useApplications } from '../context/ApplicationsProvider'
import { canApproveApplication, canRejectApplication, canReviewDocuments } from '../utils/applicationWorkflow'

function DetailField({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

export function PharmacyApplicationDetail() {
  const { applicationId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Application details'

  const {
    getApplicationById,
    ensureLoaded,
    ensureApplication,
    markDocumentVerified,
    requestDocumentReplacement,
    rejectDocument,
    approveApplication,
    rejectApplication,
  } = useApplications()

  const [loadError, setLoadError] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const application = getApplicationById(applicationId)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  useEffect(() => {
    if (!applicationId || application) return
    setLoadingDetail(true)
    ensureApplication(applicationId)
      .catch((error) => setLoadError(error.message ?? 'Application not found'))
      .finally(() => setLoadingDetail(false))
  }, [application, applicationId, ensureApplication])

  const [previewDoc, setPreviewDoc] = useState(null)
  const [verifyDoc, setVerifyDoc] = useState(null)
  const [rejectDoc, setRejectDoc] = useState(null)
  const [replacementOpen, setReplacementOpen] = useState(false)
  const [replacementPreset, setReplacementPreset] = useState(null)
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)

  const approvalCheck = useMemo(
    () => (application ? canApproveApplication(application) : { ok: false }),
    [application],
  )
  const canReject = application ? canRejectApplication(application) : false
  const canReview = application ? canReviewDocuments(application) && isSuperAdmin : false

  if (loadingDetail || (!application && !loadError)) {
    return <PageFallback />
  }

  if (!application) {
    return <Navigate to={routePaths.admin.pharmacyApplications} replace />
  }

  const rejectionLabel =
    REJECTION_CATEGORIES.find((item) => item.value === application.rejection?.category)?.label ??
    application.rejection?.category

  return (
    <div className="space-y-6">
      <PageHeader
        title={application.pharmacy.name}
        description={title}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.pharmacyApplications}>
            Back to list
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Application status</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <ApplicationStatusBadge status={application.status} />
            <span className="text-sm text-muted">Submitted {formatDateTime(application.submittedAt)}</span>
          </div>
        </div>
        {isSuperAdmin ? (
          <div className="flex flex-wrap gap-2">
            <Button
              leftIcon={<FileWarning className="h-4 w-4" />}
              variant="outline"
              onClick={() => {
                setReplacementPreset(null)
                setReplacementOpen(true)
              }}
              disabled={!canReview}
            >
              Request documents
            </Button>
            <Button
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={() => setApproveOpen(true)}
              disabled={!approvalCheck.ok}
              title={approvalCheck.ok ? undefined : approvalCheck.reason}
            >
              Approve
            </Button>
            <Button
              leftIcon={<Ban className="h-4 w-4" />}
              variant="danger"
              onClick={() => setRejectOpen(true)}
              disabled={!canReject}
            >
              Reject
            </Button>
          </div>
        ) : null}
      </Card>

      {!approvalCheck.ok && isSuperAdmin && application.status !== 'ACTIVE' && application.status !== 'REJECTED' ? (
        <p className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-muted">{approvalCheck.reason}</p>
      ) : null}

      {application.rejection ? (
        <Card title="Rejection details">
          <p className="text-sm font-medium text-ink">{rejectionLabel}</p>
          <p className="mt-2 text-sm text-muted">{application.rejection.detail}</p>
          <p className="mt-2 text-xs text-muted">
            Rejected by {application.rejection.by} on {formatDateTime(application.rejection.at)}
          </p>
        </Card>
      ) : null}

      {application.approval ? (
        <Card title="Approval">
          <p className="text-sm text-ink">
            Approved by {application.approval.by} on {formatDateTime(application.approval.at)}
          </p>
        </Card>
      ) : null}

      {application.actionRequiredReason && application.status === 'ACTION_REQUIRED' ? (
        <Card title="Action required">
          <p className="text-sm text-ink">{application.actionRequiredReason}</p>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pharmacy information">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="Pharmacy name" value={application.pharmacy.name} />
            <DetailField label="Registration ID" value={application.registrationId} />
            <DetailField label="Pharmacy type" value={application.pharmacy.type} />
            <DetailField label="Registration number" value={application.pharmacy.registrationNumber} />
            <DetailField label="Contact number" value={application.pharmacy.contactNumber} />
            <DetailField label="Email address" value={application.pharmacy.email} />
          </dl>
        </Card>

        <Card title="Owner information">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="Owner full name" value={application.owner.fullName} />
            <DetailField label="Mobile number" value={application.owner.mobile} />
            <DetailField label="Email address" value={application.owner.email} />
            <DetailField label="Account status" value={application.owner.accountStatus} />
          </dl>
        </Card>
      </div>

      <Card title="Address & location">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="Shop / building" value={application.address.shopNumber} />
          <DetailField label="Street / locality" value={application.address.street} />
          <DetailField label="Area" value={application.address.area} />
          <DetailField label="City" value={application.address.city} />
          <DetailField label="State" value={application.address.state} />
          <DetailField label="PIN code" value={application.address.pinCode} />
          <DetailField label="Latitude" value={application.address.latitude} />
          <DetailField label="Longitude" value={application.address.longitude} />
        </dl>
        <div className="mt-4">
          <MapPlaceholder latitude={application.address.latitude} longitude={application.address.longitude} />
        </div>
      </Card>

      <ApplicationDocumentsSection
        documents={application.documents}
        canReview={canReview}
        onPreview={setPreviewDoc}
        onVerify={setVerifyDoc}
        onRequestReplacement={(doc) => {
          setReplacementPreset(doc)
          setReplacementOpen(true)
        }}
        onReject={setRejectDoc}
      />

      <Card title="Application history" description="Chronological review events from mock data and this session.">
        <ApplicationHistoryTimeline history={application.history} />
      </Card>

      <DocumentPreviewModal open={Boolean(previewDoc)} document={previewDoc} onClose={() => setPreviewDoc(null)} />

      <VerifyDocumentModal
        open={Boolean(verifyDoc)}
        document={verifyDoc}
        onClose={() => setVerifyDoc(null)}
        onConfirm={(note) => {
          if (!verifyDoc) return
          markDocumentVerified(application.id, verifyDoc.id, note, adminName)
        }}
      />

      <RejectDocumentModal
        open={Boolean(rejectDoc)}
        document={rejectDoc}
        onClose={() => setRejectDoc(null)}
        onSubmit={(explanation) => {
          if (!rejectDoc) return
          rejectDocument(application.id, rejectDoc.id, explanation, adminName)
        }}
      />

      <RequestReplacementModal
        key={replacementPreset?.id ?? 'general'}
        open={replacementOpen}
        application={application}
        initialDocumentId={replacementPreset?.id ?? ''}
        onClose={() => {
          setReplacementOpen(false)
          setReplacementPreset(null)
        }}
        onSubmit={(documentId, reason, instructions) =>
          requestDocumentReplacement(application.id, documentId, reason, instructions, adminName)
        }
      />

      <ApproveApplicationModal
        open={approveOpen}
        application={application}
        onClose={() => setApproveOpen(false)}
        onConfirm={() => {
          approveApplication(application.id, adminName)
          setApproveOpen(false)
        }}
      />

      <RejectApplicationModal
        open={rejectOpen}
        application={application}
        onClose={() => setRejectOpen(false)}
        onSubmit={(category, detail) => {
          rejectApplication(application.id, category, detail, adminName)
          setRejectOpen(false)
        }}
      />
    </div>
  )
}
