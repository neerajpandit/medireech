import { ArrowLeft, Flag, MessageSquare, ShieldCheck, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import {
  EscalateModal,
  FlagIssueModal,
  InternalNoteModal,
  ResolveInvestigationModal,
} from '../components/reservations/InvestigationModals'
import { InvestigationStatusBadge } from '../components/reservations/InvestigationStatusBadge'
import { IssuePriorityBadge } from '../components/reservations/IssuePriorityBadge'
import { ReservationTimeline } from '../components/reservations/ReservationTimeline'
import { ReservationCountdown } from '../../pharmacy/components/reservations/ReservationCountdown'
import { usePlatformReservations } from '../context/PlatformReservationsProvider'
import {
  ISSUE_CATEGORY_LABELS,
} from '../../../constants/reservationInvestigations'
import {
  formatDurationMs,
  getPharmacySnapshot,
  responseDurationMs,
} from '../utils/platformReservationQueries'
import { SuggestionReviewHistory } from '../components/medicines/SuggestionReviewHistory'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function PlatformReservationDetailsPage() {
  const { reservationId } = useParams()
  const user = useAuth()
  const adminUser = { id: user?.id, name: user?.name ?? 'Admin', role: user?.role }

  const {
    ensureLoaded,
    loadState,
    getReservationById,
    getInvestigationByReservationId,
    flagIssue,
    addInternalNote,
    escalateIssue,
    resolveInvestigation,
    hasOpenInvestigation,
  } = usePlatformReservations()

  const [flagOpen, setFlagOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [escalateOpen, setEscalateOpen] = useState(false)
  const [resolveOpen, setResolveOpen] = useState(false)
  const [flagError, setFlagError] = useState('')

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const reservation = getReservationById(reservationId)
  const investigation = reservation ? getInvestigationByReservationId(reservation.id) : null
  const pharmacy = reservation ? getPharmacySnapshot(reservation.pharmacyId) : null

  if (loadState.status === 'success' && !reservation) {
    return <Navigate to={routePaths.admin.reservations} replace />
  }

  if (!reservation) return null

  const responseMs = responseDurationMs(reservation)
  const invResolved = investigation?.status === 'RESOLVED'

  return (
    <div className="space-y-6">
      <PageHeader
        title={reservation.code}
        description="Platform reservation monitoring — read-only lifecycle"
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.reservations}>
            Back to directory
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center gap-3">
        <StatusBadge status={reservation.status} />
        <InvestigationStatusBadge status={investigation?.status ?? 'NONE'} />
        {investigation?.priority ? <IssuePriorityBadge priority={investigation.priority} /> : null}
        {reservation.status === 'PENDING' ? (
          <span className="text-sm text-pending">Pending — stock is not held until pharmacy acceptance (backend).</span>
        ) : null}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Overview">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Reservation ID" value={reservation.code} />
            <Field label="Lifecycle status" value={reservation.status} />
            <Field label="Created" value={formatDateTime(reservation.createdAt)} />
            <Field
              label="Expiry"
              value={reservation.expiresAt ? formatDateTime(reservation.expiresAt) : 'Unavailable'}
            />
            <Field
              label="Pharmacy responded"
              value={reservation.pharmacyRespondedAt ? formatDateTime(reservation.pharmacyRespondedAt) : '—'}
            />
            <Field
              label="Response duration"
              value={responseMs != null ? formatDurationMs(responseMs) : 'Unavailable'}
            />
            {reservation.status === 'PENDING' ? (
              <div className="sm:col-span-2">
                <dt className="text-sm text-muted">SLA time remaining</dt>
                <dd className="text-sm font-medium">
                  {reservation.expiresAt ? (
                    <ReservationCountdown expiresAt={reservation.expiresAt} status={reservation.status} />
                  ) : (
                    'Unavailable'
                  )}
                </dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card title="Customer">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" value={reservation.customer.name} />
            <Field label="Customer ID" value={reservation.customerId} />
            <Field label="City" value={reservation.city} />
            <Field label="State" value={reservation.state} />
            <Field label="Mobile" value={reservation.customer.phone} />
            <Field label="Email" value={reservation.customer.email} />
          </dl>
        </Card>
      </div>

      <Card title="Pharmacy">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Field label="Pharmacy name" value={reservation.pharmacyName} />
          <Field label="Pharmacy ID" value={reservation.pharmacyId} />
          <Field label="Address" value={pharmacy?.address} />
          <Field label="Verification status" value={pharmacy?.verificationStatus} />
          <Field label="Account status" value={pharmacy?.accountStatus} />
          <Field label="Operating status" value={pharmacy?.operatingStatus} />
        </dl>
      </Card>

      <Card title="Medicines" description="Prescription files and clinical content are not shown in monitoring.">
        <ul className="divide-y divide-border text-sm">
          {reservation.medicines.map((med, index) => (
            <li key={`${med.name}-${index}`} className="flex flex-wrap justify-between gap-2 py-2">
              <div>
                <p className="font-medium">{med.name}</p>
                <p className="text-muted">
                  {med.form} · Qty {med.quantity}
                </p>
              </div>
              <div className="text-right">
                <p>{med.strength}</p>
                <p className="text-xs text-muted">
                  {reservation.prescription?.required ? 'Prescription required' : 'OTC / no Rx flag'}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {reservation.prescription?.required ? (
          <p className="mt-2 text-xs text-muted">
            Prescription reference {reservation.prescription.reference ?? 'on file'} — contents not displayed.
          </p>
        ) : null}
        {reservation.rejectionReason ? (
          <p className="mt-3 rounded-lg bg-canvas p-3 text-sm">Pharmacy rejection reason: {reservation.rejectionReason}</p>
        ) : null}
      </Card>

      <Card title="Reservation timeline">
        <ReservationTimeline statusHistory={reservation.statusHistory} />
      </Card>

      <Card
        title="Investigation"
        description="Separate from reservation lifecycle. Admins cannot change reservation status from here."
        action={
          <div className="flex flex-wrap gap-2">
            {!investigation && !hasOpenInvestigation(reservation.id) ? (
              <Button size="sm" leftIcon={<Flag className="h-4 w-4" />} onClick={() => setFlagOpen(true)}>
                Flag issue
              </Button>
            ) : null}
            {investigation && !invResolved ? (
              <>
                <Button size="sm" variant="outline" leftIcon={<MessageSquare className="h-4 w-4" />} onClick={() => setNoteOpen(true)}>
                  Add internal note
                </Button>
                <Button size="sm" variant="outline" leftIcon={<TrendingUp className="h-4 w-4" />} onClick={() => setEscalateOpen(true)}>
                  Escalate
                </Button>
                <Button size="sm" leftIcon={<ShieldCheck className="h-4 w-4" />} onClick={() => setResolveOpen(true)}>
                  Resolve
                </Button>
              </>
            ) : null}
            {investigation && invResolved ? (
              <Button size="sm" variant="outline" leftIcon={<MessageSquare className="h-4 w-4" />} onClick={() => setNoteOpen(true)}>
                Add internal note
              </Button>
            ) : null}
          </div>
        }
      >
        {!investigation ? (
          <p className="text-sm text-muted">No investigation linked. Flag an issue to begin a controlled review.</p>
        ) : (
          <div className="space-y-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Investigation ID" value={investigation.id} />
              <Field label="Status" value={investigation.status} />
              <Field label="Category" value={ISSUE_CATEGORY_LABELS[investigation.category]} />
              <Field label="Priority" value={investigation.priority} />
              <Field label="Description" value={investigation.description} />
              <Field label="Created by" value={`${investigation.createdBy.name} (${investigation.createdBy.role})`} />
              <Field label="Created" value={formatDateTime(investigation.createdAt)} />
            </dl>

            <div>
              <p className="mb-2 text-sm font-medium text-ink">Internal notes</p>
              <span className="mb-2 inline-block rounded bg-neutral-soft px-2 py-0.5 text-xs font-medium text-neutral">
                Internal only
              </span>
              {investigation.notes?.length ? (
                <ul className="space-y-2">
                  {investigation.notes.map((note) => (
                    <li key={note.id} className="rounded-lg border border-border bg-canvas p-3 text-sm">
                      <p>{note.text}</p>
                      <p className="mt-1 text-xs text-muted">
                        {formatDateTime(note.createdAt)} · {note.author.name} · {note.author.role}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No internal notes yet.</p>
              )}
            </div>

            {investigation.escalations?.length ? (
              <div>
                <p className="mb-2 text-sm font-medium text-ink">Escalation history</p>
                <ul className="space-y-2 text-sm">
                  {investigation.escalations.map((esc) => (
                    <li key={esc.id} className="rounded-lg border border-border p-3">
                      <p className="font-medium">{esc.reason}</p>
                      <p className="text-muted">
                        {formatDateTime(esc.at)} · {esc.escalatedBy.name} · Priority {esc.priority}
                      </p>
                      {esc.context ? <p className="mt-1 text-muted">{esc.context}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {investigation.resolution ? (
              <div className="rounded-lg border border-success bg-success-soft p-3 text-sm">
                <p className="font-medium text-success">Resolved</p>
                <p className="mt-1">{investigation.resolution.summary}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatDateTime(investigation.resolution.resolvedAt)} · {investigation.resolution.resolvedBy.name}
                </p>
              </div>
            ) : null}

            <div>
              <p className="mb-2 text-sm font-medium text-ink">Investigation activity</p>
              <SuggestionReviewHistory
                history={investigation.activityHistory?.map((entry) => ({
                  ...entry,
                  actorType: 'admin',
                  summary: entry.summary,
                }))}
              />
            </div>
          </div>
        )}
      </Card>

      <FlagIssueModal
        open={flagOpen}
        duplicateError={flagError}
        onClose={() => {
          setFlagOpen(false)
          setFlagError('')
        }}
        onConfirm={(values) => {
          const result = flagIssue({
            reservationId: reservation.id,
            category: values.category,
            priority: values.priority,
            description: values.description,
            context: values.context,
            adminUser,
          })
          if (!result.ok) {
            setFlagError(result.error)
            return
          }
          setFlagOpen(false)
          setFlagError('')
        }}
      />
      <InternalNoteModal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        onConfirm={(text) => {
          addInternalNote({ reservationId: reservation.id, text, adminUser })
          setNoteOpen(false)
        }}
      />
      <EscalateModal
        open={escalateOpen}
        currentPriority={investigation?.priority}
        onClose={() => setEscalateOpen(false)}
        onConfirm={(values) => {
          escalateIssue({
            reservationId: reservation.id,
            reason: values.reason,
            priority: values.priority,
            context: values.context,
            adminUser,
          })
          setEscalateOpen(false)
        }}
      />
      <ResolveInvestigationModal
        open={resolveOpen}
        onClose={() => setResolveOpen(false)}
        onConfirm={(summary) => {
          resolveInvestigation({ reservationId: reservation.id, summary, adminUser })
          setResolveOpen(false)
        }}
      />
    </div>
  )
}
