import { AlertTriangle, MapPinned, Pill } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'
import { AddToCartButton } from '../components/cart/AddToCartButton'
import { CustomerPageShell } from '../components/CustomerPageShell'
import { PageMeta } from '../components/PageMeta'
import { customerApi } from '../services/customerApi'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import {
  formatCustomerDosageForm,
  formatCustomerPrescriptionType,
  medicinePrimaryLabel,
  requiresPrescription,
} from '../utils/medicineDisplay'

function DetailField({ label, value }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{value}</dd>
    </div>
  )
}

export function MedicineDetailPage() {
  const { medicineId } = useParams()
  const [loadState, setLoadState] = useState({ status: 'loading', medicine: null, error: null })
  const requestSeq = useRef(0)

  useEffect(() => {
    if (!medicineId) {
      setLoadState({ status: 'error', medicine: null, error: 'Medicine id is missing.' })
      return undefined
    }

    const seq = ++requestSeq.current
    setLoadState({ status: 'loading', medicine: null, error: null })

    customerApi
      .getMedicine(medicineId)
      .then((data) => {
        if (seq !== requestSeq.current) return
        const medicine = data?.medicine
        if (!medicine) {
          setLoadState({ status: 'error', medicine: null, error: 'Medicine not found.' })
          return
        }
        setLoadState({ status: 'success', medicine, error: null })
      })
      .catch((error) => {
        if (seq !== requestSeq.current) return
        const message =
          error.status === 404
            ? 'This medicine is not in the public catalogue.'
            : error.message || 'Could not load medicine details.'
        setLoadState({ status: 'error', medicine: null, error: message })
      })
  }, [medicineId])

  if (loadState.status === 'loading') {
    return <PageLoadingState label="Loading medicine details" />
  }

  if (loadState.status === 'error') {
    return (
      <CustomerPageShell width="narrow" className="py-16">
        <ErrorState
          title="Medicine unavailable"
          description={loadState.error}
          onRetry={() => window.location.reload()}
        />
        <div className="mt-6 text-center">
          <Button to={customerRoutePaths.medicines} variant="outline">
            Back to search
          </Button>
        </div>
      </CustomerPageShell>
    )
  }

  const medicine = loadState.medicine
  const prescriptionLabel = formatCustomerPrescriptionType(medicine.prescriptionType)
  const prescriptionNeeded = requiresPrescription(medicine.prescriptionType)
  const pharmaciesUrl = `${customerRoutePaths.pharmacies}?medicineId=${encodeURIComponent(medicine.id || medicineId)}`

  return (
    <>
      <PageMeta
        title={medicinePrimaryLabel(medicine)}
        description={
          medicine.description ||
          `View ${medicinePrimaryLabel(medicine)} details and find nearby pharmacies on MediReach.`
        }
      />
      <CustomerPageShell width="content">
        <nav className="text-sm text-muted" aria-label="Breadcrumb">
          <Link to={customerRoutePaths.home} className="hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link to={customerRoutePaths.medicines} className="hover:text-primary">
            Medicines
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink">{medicinePrimaryLabel(medicine)}</span>
        </nav>

        <header className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-primary">
              <Pill className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold text-ink md:text-3xl">{medicine.name}</h1>
              <p className="mt-1 text-muted">
                {[medicine.brandName, medicine.genericName, medicine.strength].filter(Boolean).join(' · ') || null}
              </p>
              {prescriptionLabel ? (
                <div className="mt-3">
                  <Badge tone={prescriptionNeeded ? 'pending' : 'success'}>{prescriptionLabel}</Badge>
                </div>
              ) : null}
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
            <AddToCartButton medicine={medicine} size="lg" variant="outline" className="w-full min-h-11 sm:w-auto" />
            <Button
              to={pharmaciesUrl}
              size="lg"
              className="w-full min-h-11 sm:w-auto"
              leftIcon={<MapPinned className="h-4 w-4" />}
            >
              Find nearby pharmacies
            </Button>
          </div>
        </header>

        {prescriptionNeeded ? (
          <div
            className="mt-6 flex gap-3 rounded-xl border border-pending/30 bg-pending-soft px-4 py-3 text-sm text-ink"
            role="note"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-pending" aria-hidden="true" />
            <p>
              This medicine requires a valid prescription. Availability information is for planning only; purchase and
              reservation follow pharmacy and prescription rules in the customer app.
            </p>
          </div>
        ) : null}

        <Card title="Catalogue details" className="mt-8">
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailField label="Brand" value={medicine.brandName} />
            <DetailField label="Generic name" value={medicine.genericName} />
            <DetailField label="Composition" value={medicine.composition} />
            <DetailField label="Strength" value={medicine.strength} />
            <DetailField label="Dosage form" value={formatCustomerDosageForm(medicine.dosageForm)} />
            <DetailField label="Manufacturer" value={medicine.manufacturer} />
            <DetailField label="Pack size" value={medicine.packSize} />
            <DetailField label="Unit" value={medicine.unit} />
            <DetailField label="Category" value={medicine.medicineCategory} />
            <DetailField label="Prescription" value={prescriptionLabel} />
          </dl>
          {medicine.description ? (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-semibold text-ink">Description</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{medicine.description}</p>
            </div>
          ) : null}
        </Card>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button to={customerRoutePaths.cart} variant="secondary" className="min-h-11 w-full sm:w-auto">
            View medicine list
          </Button>
          <Button to={customerRoutePaths.medicines} variant="outline" className="min-h-11 w-full sm:w-auto">
            Search more medicines
          </Button>
          <Button to={customerRoutePaths.getApp} variant="ghost" className="min-h-11 w-full sm:w-auto">
            Reserve in the customer app
          </Button>
        </div>
      </CustomerPageShell>
    </>
  )
}