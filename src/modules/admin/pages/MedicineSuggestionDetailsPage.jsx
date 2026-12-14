import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { DuplicateMedicineMatches } from '../components/medicines/DuplicateMedicineMatches'
import {
  SuggestionApproveModal,
  SuggestionInfoModal,
  SuggestionRejectModal,
} from '../components/medicines/SuggestionReviewModal'
import { SuggestionReviewHistory } from '../components/medicines/SuggestionReviewHistory'
import { SuggestionStatusBadge } from '../components/medicines/SuggestionStatusBadge'
import { useMedicineCatalogue } from '../context/MedicineCatalogueProvider'
import {
  formatCompositionLine,
  formatDosageForm,
  formatPackSize,
  formatPrescriptionType,
} from '../utils/medicineDisplay'
import { isTerminalSuggestionStatus } from '../utils/medicineSuggestionQueries'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function MedicineSuggestionDetailsPage() {
  const { suggestionId } = useParams()
  const user = useAuth()
  const canReview = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const {
    ensureLoaded,
    loadState,
    getSuggestionById,
    getMedicineById,
    findDuplicates,
    markSuggestionUnderReview,
    requestSuggestionInfo,
    rejectSuggestion,
    approveSuggestion,
  } = useMedicineCatalogue()

  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [linkToMedicineId, setLinkToMedicineId] = useState(null)
  const [catalogueStatus, setCatalogueStatus] = useState('ACTIVE')
  const [searchVisibility, setSearchVisibility] = useState(false)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const suggestion = getSuggestionById(suggestionId)
  const linkedMedicine = suggestion?.linkedMedicineId ? getMedicineById(suggestion.linkedMedicineId) : null

  if (loadState.status === 'success' && !suggestion) {
    return <Navigate to={routePaths.admin.medicineSuggestions} replace />
  }

  if (!suggestion) return null

  const duplicateMatches = findDuplicates(suggestion)
  const terminal = isTerminalSuggestionStatus(suggestion.status)

  return (
    <div className="space-y-6">
      <PageHeader
        title={suggestion.medicineName}
        description={suggestion.id}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.medicineSuggestions}>
            Back to queue
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <SuggestionStatusBadge status={suggestion.status} />
        {canReview && !terminal ? (
          <div className="flex flex-wrap gap-2">
            {suggestion.status !== 'UNDER_REVIEW' ? (
              <Button variant="outline" onClick={() => markSuggestionUnderReview(suggestion.id, adminName)}>
                Mark under review
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => setInfoOpen(true)}>
              Request information
            </Button>
            <Button variant="danger" onClick={() => setRejectOpen(true)}>
              Reject
            </Button>
            <Button onClick={() => setApproveOpen(true)}>Approve</Button>
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Suggestion information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Medicine name" value={suggestion.medicineName} />
            <Field label="Brand" value={suggestion.brandName} />
            <Field label="Generic name" value={suggestion.genericName} />
            <Field label="Manufacturer" value={suggestion.manufacturer} />
            <Field label="Composition" value={formatCompositionLine(suggestion.compositions)} />
            <Field label="Dosage form" value={formatDosageForm(suggestion.dosageForm)} />
            <Field label="Route" value={suggestion.routeOfAdministration} />
            <Field label="Pack size" value={formatPackSize(suggestion.packSize)} />
            <Field label="Prescription type" value={formatPrescriptionType(suggestion.prescriptionType)} />
            <Field label="Additional notes" value={suggestion.additionalNotes} />
          </dl>
        </Card>
        <Card title="Pharmacy information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Pharmacy name" value={suggestion.pharmacyName} />
            <Field label="Pharmacy ID" value={suggestion.pharmacyId} />
            <Field label="Submitted by" value={suggestion.submittedBy} />
            <Field label="Submitted" value={formatDateTime(suggestion.submittedAt)} />
            <Field label="Last updated" value={formatDateTime(suggestion.updatedAt)} />
          </dl>
          {suggestion.adminMessage ? (
            <p className="mt-4 rounded-lg bg-canvas p-3 text-sm text-ink">{suggestion.adminMessage}</p>
          ) : null}
        </Card>
      </div>

      <Card title="Possible duplicate medicines">
        <DuplicateMedicineMatches matches={duplicateMatches} />
        {!duplicateMatches.length ? (
          <p className="text-sm text-muted">No close catalogue matches detected in mock data.</p>
        ) : null}
      </Card>

      {linkedMedicine ? (
        <Card title="Linked catalogue medicine">
          <p className="text-sm">
            {linkedMedicine.medicineName} ({linkedMedicine.id}) — {linkedMedicine.catalogueStatus}
          </p>
          <Button className="mt-2" variant="outline" size="sm" to={routePaths.admin.medicineDetail(linkedMedicine.id)}>
            Open medicine
          </Button>
        </Card>
      ) : null}

      <Card title="Review history">
        <SuggestionReviewHistory history={suggestion.reviewHistory} />
      </Card>

      {canReview ? (
        <>
          <SuggestionApproveModal
            open={approveOpen}
            suggestion={suggestion}
            duplicateMatches={duplicateMatches}
            linkToMedicineId={linkToMedicineId}
            onSelectLink={setLinkToMedicineId}
            onClearLink={() => setLinkToMedicineId(null)}
            catalogueStatus={catalogueStatus}
            onCatalogueStatusChange={setCatalogueStatus}
            searchVisibility={searchVisibility}
            onSearchVisibilityChange={setSearchVisibility}
            onClose={() => setApproveOpen(false)}
            onConfirm={(payload) => {
              approveSuggestion({ suggestionId: suggestion.id, adminName, ...payload })
              setApproveOpen(false)
            }}
          />
          <SuggestionRejectModal
            open={rejectOpen}
            onClose={() => setRejectOpen(false)}
            onConfirm={(reason) => {
              rejectSuggestion(suggestion.id, reason, adminName)
              setRejectOpen(false)
            }}
          />
          <SuggestionInfoModal
            open={infoOpen}
            onClose={() => setInfoOpen(false)}
            onConfirm={(message) => {
              requestSuggestionInfo(suggestion.id, message, adminName)
              setInfoOpen(false)
            }}
          />
        </>
      ) : null}
    </div>
  )
}
