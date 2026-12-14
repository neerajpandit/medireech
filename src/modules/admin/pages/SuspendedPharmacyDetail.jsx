import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { ROLES } from '../../../constants/roles'
import { REACTIVATION_REJECTION_CATEGORIES } from '../../../constants/suspension'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { PharmacyActivityTimeline } from '../components/approved/PharmacyActivityTimeline'
import {
  ReactivationStatusBadge,
  SuspensionReviewStatusBadge,
} from '../components/suspended/ReactivationStatusBadge'
import { useApprovedPharmacies } from '../context/ApprovedPharmaciesProvider'
import { categoryLabel } from '../utils/suspendedPharmacyQueries'

const noteSchema = z.object({ text: z.string().trim().min(5, 'Note is required') })
const startReviewSchema = z.object({
  reason: z.string().trim().min(5, 'Reason is required'),
  notes: z.string().trim().optional(),
})
const requestInfoSchema = z.object({
  message: z.string().trim().min(10, 'Instructions are required'),
})
const rejectSchema = z.object({
  category: z.string().min(1, 'Select a category'),
  detail: z.string().trim().min(15, 'Explanation is required'),
})

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm text-ink">{value || '—'}</dd>
    </div>
  )
}

export function SuspendedPharmacyDetail() {
  const { pharmacyId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const {
    ensureLoaded,
    loadState,
    getPharmacyById,
    getEnrichment,
    getRequestsForPharmacy,
    getTimeline,
    startAdminReview,
    addInternalNote,
    requestAdditionalInfo,
    approveReactivation,
    rejectReactivation,
    canApproveReactivation,
  } = useApprovedPharmacies()

  const [noteOpen, setNoteOpen] = useState(false)
  const [startOpen, setStartOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [approveOpen, setApproveOpen] = useState(false)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const pharmacy = getPharmacyById(pharmacyId)
  const enrichment = getEnrichment(pharmacyId)
  const requests = getRequestsForPharmacy(pharmacyId)
  const timeline = getTimeline(pharmacyId, !isSuperAdmin)
  const openRequest = requests.find((req) => !['APPROVED', 'REJECTED'].includes(req.status))
  const approvalCheck = canApproveReactivation(pharmacyId)

  const noteForm = useForm({ resolver: zodResolver(noteSchema), defaultValues: { text: '' } })
  const startForm = useForm({ resolver: zodResolver(startReviewSchema), defaultValues: { reason: '', notes: '' } })
  const infoForm = useForm({ resolver: zodResolver(requestInfoSchema), defaultValues: { message: '' } })
  const rejectForm = useForm({
    resolver: zodResolver(rejectSchema),
    defaultValues: { category: '', detail: '' },
  })

  if (loadState.status === 'success' && !pharmacy) {
    return <Navigate to={routePaths.admin.suspendedPharmacies} replace />
  }

  if (!pharmacy || pharmacy.suspensionStatus !== 'SUSPENDED') {
    if (loadState.status === 'loading' || loadState.status === 'idle') return null
    return <Navigate to={routePaths.admin.suspendedPharmacies} replace />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={pharmacy.pharmacy.name}
        description="Suspended pharmacy case file"
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.suspendedPharmacies}>
            Back
          </Button>
        }
      />

      {isSuperAdmin ? (
        <Card title="Super Admin actions">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setStartOpen(true)}>
              Start review
            </Button>
            <Button variant="outline" onClick={() => setNoteOpen(true)}>
              Add internal note
            </Button>
            <Button variant="outline" disabled={!openRequest} onClick={() => setInfoOpen(true)}>
              Request additional information
            </Button>
            <Button disabled={!approvalCheck.ok} title={approvalCheck.reason} onClick={() => setApproveOpen(true)}>
              Approve reactivation
            </Button>
            <Button variant="danger" disabled={!openRequest} onClick={() => setRejectOpen(true)}>
              Reject reactivation
            </Button>
          </div>
          {!approvalCheck.ok ? <p className="mt-3 text-sm text-muted">{approvalCheck.reason}</p> : null}
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pharmacy information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Pharmacy name" value={pharmacy.pharmacy.name} />
            <Field label="Registration ID" value={pharmacy.registrationId} />
            <Field label="Owner" value={pharmacy.owner.fullName} />
            <Field label="Email" value={pharmacy.owner.email} />
            <Field label="Mobile" value={pharmacy.owner.mobile} />
            <Field label="Approved" value={formatDateTime(pharmacy.approvedAt)} />
            <Field label="Verification status" value={pharmacy.verificationStatus} />
            <Field label="Account status" value={pharmacy.accountStatus} />
          </dl>
          <p className="mt-3 text-sm text-muted">
            {pharmacy.address.shopNumber}, {pharmacy.address.street}, {pharmacy.address.city},{' '}
            {pharmacy.address.state} {pharmacy.address.pinCode}
          </p>
        </Card>

        <Card title="Suspension information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Suspension date" value={formatDateTime(enrichment?.effectiveDate)} />
            <Field label="Reason category" value={categoryLabel(enrichment?.suspensionCategory)} />
            <Field label="Suspended by" value={enrichment?.suspendedBy} />
          </dl>
          <p className="mt-3 text-sm text-ink">{enrichment?.suspensionDetail}</p>
          {enrichment?.evidenceRefs?.length ? (
            <p className="mt-2 text-xs text-muted">Evidence refs: {enrichment.evidenceRefs.join(', ')}</p>
          ) : null}
          {isSuperAdmin && enrichment?.internalNotes?.length ? (
            <div className="mt-4 rounded-lg border border-line bg-canvas p-3">
              <p className="text-xs font-medium text-muted">Internal notes (admin only)</p>
              <ul className="mt-2 space-y-2 text-sm">
                {enrichment.internalNotes.map((note) => (
                  <li key={note.id}>
                    {note.text}
                    <span className="block text-xs text-muted">
                      {note.author} · {formatDateTime(note.at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      </div>

      <Card title="Review information">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Review status</dt>
            <dd className="mt-1">
              <SuspensionReviewStatusBadge status={enrichment?.review?.status ?? 'PENDING_REVIEW'} />
            </dd>
          </div>
          <Field label="Initiation type" value={enrichment?.review?.initiationType ?? '—'} />
          <Field label="Assigned Super Admin" value={enrichment?.review?.assignedTo ?? '—'} />
          <Field label="Review start" value={enrichment?.review?.startedAt ? formatDateTime(enrichment.review.startedAt) : '—'} />
        </dl>
        {isSuperAdmin && enrichment?.review?.internalInvestigationNotes?.length ? (
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {enrichment.review.internalInvestigationNotes.map((note) => (
              <li key={note.id}>
                {note.text} — {note.author}
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <Card title="Reactivation requests" padded={false}>
        <div className="divide-y divide-line">
          {requests.length ? (
            requests.map((req) => (
              <div key={req.id} className="space-y-2 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{req.id}</p>
                  <ReactivationStatusBadge status={req.status} />
                </div>
                <Field label="Initiated by" value={req.initiatedBy} />
                <Field label="Submitted" value={formatDateTime(req.submittedAt)} />
                <Field label="Explanation" value={req.explanation} />
                <Field label="Corrective actions" value={req.correctiveActions} />
                {req.ownerActionRequired ? (
                  <Field label="Action required" value={req.ownerActionRequired.message} />
                ) : null}
                {req.rejection ? <Field label="Rejection" value={req.rejection.detail} /> : null}
              </div>
            ))
          ) : (
            <p className="px-5 py-4 text-sm text-muted">No reactivation requests yet.</p>
          )}
        </div>
      </Card>

      <Card title="Audit timeline">
        <PharmacyActivityTimeline history={timeline.map((e) => ({ id: e.id, at: e.at, summary: e.summary, actor: e.actor }))} />
      </Card>

      {isSuperAdmin ? (
        <>
          <Modal
            open={noteOpen}
            title="Add internal note"
            onClose={() => setNoteOpen(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setNoteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={noteForm.handleSubmit((values) => {
                    addInternalNote(pharmacyId, values.text, adminName)
                    noteForm.reset()
                    setNoteOpen(false)
                  })}
                >
                  Save note
                </Button>
              </>
            }
          >
            <Input label="Internal note" error={noteForm.formState.errors.text?.message} {...noteForm.register('text')} />
          </Modal>

          <Modal
            open={startOpen}
            title="Start reactivation review"
            onClose={() => setStartOpen(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setStartOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={startForm.handleSubmit((values) => {
                    startAdminReview(pharmacyId, values.reason, values.notes, adminName)
                    startForm.reset()
                    setStartOpen(false)
                  })}
                >
                  Start review
                </Button>
              </>
            }
          >
            <div className="space-y-3">
              <Input label="Review reason" error={startForm.formState.errors.reason?.message} {...startForm.register('reason')} />
              <Input label="Internal notes" {...startForm.register('notes')} />
            </div>
          </Modal>

          <Modal
            open={infoOpen}
            title="Request additional information"
            onClose={() => setInfoOpen(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setInfoOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={infoForm.handleSubmit((values) => {
                    if (openRequest) requestAdditionalInfo(pharmacyId, openRequest.id, values.message, adminName)
                    infoForm.reset()
                    setInfoOpen(false)
                  })}
                >
                  Send request
                </Button>
              </>
            }
          >
            <Input label="Instructions to pharmacy" error={infoForm.formState.errors.message?.message} {...infoForm.register('message')} />
          </Modal>

          <ConfirmDialog
            open={approveOpen}
            title="Approve reactivation"
            description={`Remove suspension for ${pharmacy.pharmacy.name}. Account status (${pharmacy.accountStatus}) will be preserved.`}
            confirmLabel="Approve reactivation"
            onClose={() => setApproveOpen(false)}
            onConfirm={() => {
              approveReactivation(pharmacyId, adminName)
              setApproveOpen(false)
            }}
          />

          <Modal
            open={rejectOpen}
            title="Reject reactivation"
            onClose={() => setRejectOpen(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setRejectOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={rejectForm.handleSubmit((values) => {
                    if (openRequest) rejectReactivation(pharmacyId, openRequest.id, values.category, values.detail, adminName)
                    rejectForm.reset()
                    setRejectOpen(false)
                  })}
                >
                  Reject
                </Button>
              </>
            }
          >
            <div className="space-y-3">
              <Input label="Category" list="reject-categories" error={rejectForm.formState.errors.category?.message} {...rejectForm.register('category')} />
              <datalist id="reject-categories">
                {REACTIVATION_REJECTION_CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </datalist>
              <Input label="Detailed explanation" error={rejectForm.formState.errors.detail?.message} {...rejectForm.register('detail')} />
            </div>
          </Modal>
        </>
      ) : null}
    </div>
  )
}
