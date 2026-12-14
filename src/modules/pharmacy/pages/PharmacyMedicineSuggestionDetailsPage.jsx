import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { fieldClassName } from '../../../components/ui/fieldStyles'
import { formatDateTime } from '../../../utils/format'
import { SuggestionReviewHistory } from '../../admin/components/medicines/SuggestionReviewHistory'
import { SuggestionStatusBadge } from '../../admin/components/medicines/SuggestionStatusBadge'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'
import { resolvePharmacyIdForUser } from '../../admin/utils/pharmacyUser'
import {
  formatCompositionLine,
  formatDosageForm,
  formatPackSize,
  formatPrescriptionType,
} from '../../admin/utils/medicineDisplay'

export function PharmacyMedicineSuggestionDetailsPage() {
  const { suggestionId } = useParams()
  const user = useAuth()
  const pharmacyId = resolvePharmacyIdForUser(user)
  const { ensureLoaded, loadState, getSuggestionById, getMedicineById, respondToActionRequired } = useMedicineCatalogue()
  const [responseNotes, setResponseNotes] = useState('')

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const suggestion = getSuggestionById(suggestionId)
  const linkedMedicine = suggestion?.linkedMedicineId ? getMedicineById(suggestion.linkedMedicineId) : null

  if (loadState.status === 'success' && (!suggestion || suggestion.pharmacyId !== pharmacyId)) {
    return <Navigate to={routePaths.pharmacy.medicineSuggestions} replace />
  }

  if (!suggestion) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title={suggestion.medicineName}
        description={suggestion.id}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.pharmacy.medicineSuggestions}>
            Back to my suggestions
          </Button>
        }
      />

      <Card className="flex items-center gap-3">
        <SuggestionStatusBadge status={suggestion.status} />
        <span className="text-sm text-muted">Updated {formatDateTime(suggestion.updatedAt)}</span>
      </Card>

      <Card title="Submitted details">
        <dl className="grid gap-3 text-sm md:grid-cols-2">
          <div><dt className="text-muted">Generic</dt><dd>{suggestion.genericName}</dd></div>
          <div><dt className="text-muted">Brand</dt><dd>{suggestion.brandName || '—'}</dd></div>
          <div className="md:col-span-2"><dt className="text-muted">Composition</dt><dd>{formatCompositionLine(suggestion.compositions)}</dd></div>
          <div><dt className="text-muted">Dosage form</dt><dd>{formatDosageForm(suggestion.dosageForm)}</dd></div>
          <div><dt className="text-muted">Pack</dt><dd>{formatPackSize(suggestion.packSize)}</dd></div>
          <div><dt className="text-muted">Prescription</dt><dd>{formatPrescriptionType(suggestion.prescriptionType)}</dd></div>
          <div className="md:col-span-2"><dt className="text-muted">Your notes</dt><dd>{suggestion.additionalNotes || '—'}</dd></div>
        </dl>
      </Card>

      {suggestion.status === 'ACTION_REQUIRED' ? (
        <Card title="Information requested" description={suggestion.adminMessage}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-ink">Your response</span>
            <textarea
              className={fieldClassName(false)}
              rows={4}
              value={responseNotes}
              onChange={(event) => setResponseNotes(event.target.value)}
            />
          </label>
          <Button
            className="mt-3"
            disabled={!responseNotes.trim()}
            onClick={() => {
              respondToActionRequired({
                suggestionId: suggestion.id,
                pharmacyActor: user?.name ?? 'Pharmacy owner',
                payload: { additionalNotes: responseNotes.trim() },
              })
              setResponseNotes('')
            }}
          >
            Submit requested information
          </Button>
        </Card>
      ) : null}

      {linkedMedicine ? (
        <Card title="Linked catalogue medicine">
          <p className="text-sm">
            Approved as {linkedMedicine.medicineName} ({linkedMedicine.id}). You can add it to inventory when active and
            visible in search.
          </p>
        </Card>
      ) : null}

      {suggestion.status === 'REJECTED' && suggestion.adminMessage ? (
        <Card title="Rejection reason">
          <p className="text-sm text-ink">{suggestion.adminMessage}</p>
        </Card>
      ) : null}

      <Card title="Review history">
        <SuggestionReviewHistory history={suggestion.reviewHistory} />
      </Card>
    </div>
  )
}
