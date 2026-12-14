import { NavLink } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'
import { routePaths } from '../../../routes/routePaths'
import { LocationSelector } from './LocationSelector'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import { useCustomerCart } from '../hooks/useCustomerCart'

export function PublicMobileNav({ id, open, onClose, items }) {
  const { count } = useCustomerCart()

  if (!open) return null

  return (
    <div
      id={id}
      className="max-h-[min(70vh,calc(100dvh-4rem))] overflow-y-auto border-t border-line bg-surface lg:hidden"
    >
      <nav className="flex flex-col gap-0.5 px-3 py-3" aria-label="Mobile">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'min-h-12 rounded-xl px-4 py-3 text-base font-medium',
                isActive ? 'bg-mint text-primary' : 'text-ink active:bg-canvas',
              )
            }
          >
            {item.shortLabel || item.label}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-3 border-t border-line px-3 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <LocationSelector compact />
        <Button to={customerRoutePaths.cart} variant="secondary" size="lg" className="w-full min-h-11" onClick={onClose}>
          Medicine list {count > 0 ? `(${count})` : ''}
        </Button>
        <Button to={routePaths.login} variant="outline" size="lg" className="w-full min-h-11" onClick={onClose}>
          Pharmacy sign in
        </Button>
      </div>
    </div>
  )
}