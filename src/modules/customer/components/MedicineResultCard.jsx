import { ChevronRight, Pill } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AddToCartButton } from './cart/AddToCartButton'
import { useCustomerCart } from '../hooks/useCustomerCart'
import { resolveMedicineId } from '../utils/customerCartStorage'
import { Badge } from '../../../components/ui/Badge'
import { cn } from '../../../utils/cn'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import {
  formatCustomerDosageForm,
  formatCustomerPrescriptionType,
  medicinePrimaryLabel,
  medicineSubtitle,
  requiresPrescription,
} from '../utils/medicineDisplay'

export function MedicineResultCard({ medicine, className }) {
  const medicineId = resolveMedicineId(medicine)
  const { isInCart } = useCustomerCart()
  const added = isInCart(medicineId)
  const prescriptionLabel = formatCustomerPrescriptionType(medicine.prescriptionType)
  const prescriptionNeeded = requiresPrescription(medicine.prescriptionType)

  return (
    <article
      className={cn(
        'group rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-primary/30 hover:shadow-card md:p-5',
        added && 'border-line bg-neutral-soft',
        className,
      )}
    >
      <div className="flex items-start gap-3">
      <Link to={customerRoutePaths.medicineDetail(medicineId)} className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
          <Pill className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-ink group-hover:text-primary">{medicinePrimaryLabel(medicine)}</h2>
            {prescriptionLabel ? (
              <Badge tone={prescriptionNeeded ? 'pending' : 'success'}>{prescriptionLabel}</Badge>
            ) : null}
            {added ? <Badge tone="neutral">Added</Badge> : null}
          </span>
          {medicineSubtitle(medicine) ? (
            <p className="mt-1 text-sm text-muted">{medicineSubtitle(medicine)}</p>
          ) : null}
          <dl className="mt-3 grid gap-1 text-sm text-muted sm:grid-cols-2">
            {medicine.composition ? (
              <div>
                <dt className="sr-only">Composition</dt>
                <dd className="line-clamp-2">{medicine.composition}</dd>
              </div>
            ) : null}
            {medicine.dosageForm ? (
              <div>
                <dt className="inline font-medium text-ink">Form: </dt>
                <dd className="inline">{formatCustomerDosageForm(medicine.dosageForm)}</dd>
              </div>
            ) : null}
            {medicine.manufacturer ? (
              <div>
                <dt className="inline font-medium text-ink">Manufacturer: </dt>
                <dd className="inline">{medicine.manufacturer}</dd>
              </div>
            ) : null}
            {medicine.packSize ? (
              <div>
                <dt className="inline font-medium text-ink">Pack: </dt>
                <dd className="inline">{medicine.packSize}</dd>
              </div>
            ) : null}
          </dl>
        </span>
        <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted group-hover:text-primary" aria-hidden="true" />
      </Link>
      <AddToCartButton medicine={medicine} className="shrink-0" />
      </div>
    </article>
  )
}