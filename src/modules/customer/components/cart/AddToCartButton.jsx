import { Check, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../../../components/ui/Button'
import { cn } from '../../../../utils/cn'
import { useCustomerCart } from '../../hooks/useCustomerCart'
import { resolveMedicineId } from '../../utils/customerCartStorage'

export function AddToCartButton({ medicine, size = 'sm', variant = 'outline', className, showQuantity = true }) {
  const { addMedicine, getCartLine } = useCustomerCart()
  const [loading, setLoading] = useState(false)
  const medicineId = resolveMedicineId(medicine)
  const cartLine = getCartLine(medicineId)
  const inCart = Boolean(cartLine)

  if (inCart) {
    return (
      <div className={cn('flex flex-col gap-1 sm:items-end', className)}>
        <span
          className="inline-flex h-11 min-h-11 min-w-[5.5rem] w-full items-center justify-center gap-2 rounded-lg border border-line bg-neutral-soft px-4 text-sm font-medium text-muted sm:w-auto"
          role="status"
        >
          <Check className="h-4 w-4 text-neutral" aria-hidden="true" />
          Added
        </span>
        {showQuantity && cartLine.quantity > 1 ? (
          <span className="text-xs text-muted sm:text-right">Qty {cartLine.quantity}</span>
        ) : null}
      </div>
    )
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={cn('min-h-11', className)}
      loading={loading}
      leftIcon={<ShoppingCart className="h-4 w-4" />}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        setLoading(true)
        const result = addMedicine(medicine, 1)
        setLoading(false)
        if (!result.ok && result.reason === 'full') {
          toast.error('Your medicine list is full. Remove an item to add another.')
          return
        }
        if (result.ok) {
          toast.success('Added to your medicine list.')
        }
      }}
    >
      Add
    </Button>
  )
}