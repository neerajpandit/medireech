import { NavLink } from 'react-router-dom'
import { routePaths } from '../../../../routes/routePaths'
import { cn } from '../../../../utils/cn'

const tabs = [
  { to: routePaths.pharmacy.inventory, label: 'Overview', end: true },
  { to: routePaths.pharmacy.inventoryMovements, label: 'Stock movements', end: true },
]

export function InventorySubnav() {
  return (
    <nav className="mb-6 flex flex-wrap gap-2 border-b border-line pb-3" aria-label="Inventory sections">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-canvas hover:text-ink',
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
