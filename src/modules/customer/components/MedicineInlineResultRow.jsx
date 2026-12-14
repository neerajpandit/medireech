import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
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
import { AddToCartButton } from './cart/AddToCartButton'
import { useCustomerCart } from '../hooks/useCustomerCart'
import { resolveMedicineId } from '../utils/customerCartStorage'

export function MedicineInlineResultRow({ medicine, className }) {
  const medicineId = resolveMedicineId(medicine)
  const { isInCart } = useCustomerCart()
  const added = isInCart(medicineId)
  const prescriptionLabel = formatCustomerPrescriptionType(medicine.prescriptionType)
  const prescriptionNeeded = requiresPrescription(medicine.prescriptionType)

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-line px-4 py-4 last:border-b-0 sm:flex-row sm:items-start sm:justify-between md:px-5',
        added && 'bg-neutral-soft',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-ink">{medicinePrimaryLabel(medicine)}</p>
          {prescriptionLabel ? (
            <Badge tone={prescriptionNeeded ? 'pending' : 'success'}>{prescriptionLabel}</Badge>
          ) : null}
          {added ? <Badge tone="neutral">Added</Badge> : null}
        </div>
        {medicineSubtitle(medicine) ? <p className="mt-0.5 text-sm text-muted">{medicineSubtitle(medicine)}</p> : null}
        {medicine.composition ? (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{medicine.composition}</p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {medicine.dosageForm ? <span>Form: {formatCustomerDosageForm(medicine.dosageForm)}</span> : null}
          {medicine.manufacturer ? <span>{medicine.manufacturer}</span> : null}
        </div>
        <Link
          to={customerRoutePaths.medicineDetail(medicineId)}
          className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View details
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      <AddToCartButton medicine={medicine} size="md" className="w-full shrink-0 sm:w-[9.5rem]" />
    </div>
  )
}