import { Plus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../../../utils/cn'
import { useCustomerCart } from '../../hooks/useCustomerCart'
import { customerRoutePaths } from '../../routes/customerRoutePaths'

/**
 * Selected medicines for comparison flows — removable chips, mobile-friendly.
 */
export function MedicineListChips({ className, showAddLink = true }) {
  const { items, removeMedicine } = useCustomerCart()

  if (items.length === 0) {
    return (
      <div className={cn('rounded-xl border border-dashed border-line bg-canvas px-4 py-3', className)}>
        <p className="text-sm text-muted">No medicines in your list yet.</p>
        {showAddLink ? (
          <Link
            to={customerRoutePaths.medicines}
            className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Search and add medicines
          </Link>
        ) : null}
      </div>
    )
  }

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Medicines to compare</p>
      <ul className="-mx-1 flex flex-wrap gap-2 px-1" aria-label="Selected medicines">
        {items.map((item) => (
          <li key={item.medicineId}>
            <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-line bg-surface py-1.5 pl-3 pr-1.5 text-sm shadow-sm">
              <Link
                to={customerRoutePaths.medicineDetail(item.medicineId)}
                className="max-w-[12rem] truncate font-medium text-ink hover:text-primary sm:max-w-[14rem]"
              >
                {item.name}
                {item.quantity > 1 ? ` ×${item.quantity}` : ''}
              </Link>
              <button
                type="button"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-neutral-soft hover:text-ink"
                aria-label={`Remove ${item.name} from list`}
                onClick={() => removeMedicine(item.medicineId)}
              >
                <X className="h-4 w-4" />
              </button>
            </span>
          </li>
        ))}
      </ul>
      {showAddLink ? (
        <Link
          to={customerRoutePaths.medicines}
          className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add another medicine
        </Link>
      ) : null}
    </div>
  )
}