import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'
import { useCustomerCart } from '../hooks/useCustomerCart'
import { customerRoutePaths } from '../routes/customerRoutePaths'

/** Mobile-only bottom bar so customers can jump to list / pharmacies while browsing. */
export function CustomerStickyCartBar() {
  const { count, totalUnits } = useCustomerCart()

  if (count === 0) return null

  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 p-3 shadow-[0_-8px_24px_rgb(31_41_55/0.08)] backdrop-blur',
        'pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        'md:hidden',
      )}
      role="region"
      aria-label="Medicine list quick actions"
    >
      <div className="mx-auto flex max-w-lg items-center gap-3">
        <Link
          to={customerRoutePaths.cart}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-neutral-soft px-3 py-2.5"
        >
          <ShoppingBag className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 truncate text-sm font-medium text-ink">
            {count} medicine{count === 1 ? '' : 's'}
            {totalUnits > count ? ` · ${totalUnits} units` : ''}
          </span>
        </Link>
        <Button
          to={`${customerRoutePaths.pharmacies}?mode=medicines`}
          size="md"
          className="min-h-11 shrink-0 px-4"
        >
          Pharmacies
        </Button>
      </div>
    </div>
  )
}