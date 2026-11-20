import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { childIsActive } from '../../utils/navigation'
import { cn } from '../../utils/cn'
import { BrandMark } from './BrandMark'

function navItemClass(active, collapsed) {
  return cn(
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
    collapsed && 'justify-center px-2',
    active ? 'bg-mint text-primary' : 'text-ink hover:bg-canvas',
  )
}

function NavItem({ item, collapsed, onNavigate }) {
  const { pathname } = useLocation()
  const Icon = item.icon
  const hasChildren = Boolean(item.children?.length)
  const locationActive = childIsActive(item.children, pathname)
  const [open, setOpen] = useState(locationActive)
  const [trackedActive, setTrackedActive] = useState(locationActive)

  if (locationActive !== trackedActive) {
    setTrackedActive(locationActive)
    if (locationActive) setOpen(true)
  }

  if (!hasChildren) {
    return (
      <NavLink
        to={item.to}
        end={item.end !== false}
        title={item.label}
        onClick={onNavigate}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
        {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
      </NavLink>
    )
  }

  if (collapsed) {
    return (
      <NavLink
        to={item.to}
        end={item.end !== false}
        title={item.label}
        onClick={onNavigate}
        className={({ isActive }) => navItemClass(isActive || locationActive, true)}
      >
        {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
        <span className="sr-only">{item.label}</span>
      </NavLink>
    )
  }

  return (
    <div>
      <div className={navItemClass(locationActive, false)}>
        <NavLink
          to={item.to}
          end={item.end !== false}
          onClick={onNavigate}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
          <span className="truncate">{item.label}</span>
        </NavLink>
        <button
          type="button"
          className="rounded-md p-1 hover:bg-surface"
          aria-expanded={open}
          aria-label={open ? `Collapse ${item.label}` : `Expand ${item.label}`}
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      {open ? (
        <div className="mt-1 space-y-1 border-l border-line pl-3 ml-5">
          {item.children.map((child) => (
            <NavItem key={child.id} item={child} collapsed={false} onNavigate={onNavigate} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function SidebarNav({ items, collapsed = false, onNavigate }) {
  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {items.map((item) => (
        <NavItem key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </nav>
  )
}

export function Sidebar({ items, collapsed, area }) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface lg:flex',
        collapsed ? 'w-[4.75rem]' : 'w-64',
      )}
    >
      <div className={cn('border-b border-line px-3 py-4', collapsed && 'px-2')}>
        <BrandMark collapsed={collapsed} area={area} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <SidebarNav items={items} collapsed={collapsed} />
      </div>
      {collapsed ? null : (
        <p className="border-t border-line px-4 py-3 text-xs leading-5 text-muted">
          Menu items follow your role. The API still enforces access.
        </p>
      )}
    </aside>
  )
}
