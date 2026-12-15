import { forwardRef } from 'react'
import { cn } from '../../../../utils/cn'
import { fieldClassName } from '../../../../components/ui/fieldStyles'

/** Compact table cell input (no label wrapper — better for purchase line grids). */
export const PurchaseTableInput = forwardRef(function PurchaseTableInput(
  { className, type = 'text', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        fieldClassName(false),
        'w-full min-h-[2.5rem] px-2.5 py-2 text-sm',
        type === 'number' ? 'tabular-nums' : null,
        className,
      )}
      {...props}
    />
  )
})