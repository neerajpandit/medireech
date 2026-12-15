import { useState } from 'react'
<<<<<<< HEAD
import { ChevronDown } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { childIsActive } from '../../utils/navigation'
=======
import { ChevronDown, ChevronRight } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { childIsActive, flattenNavigationItems, isSectionNavigation } from '../../utils/navigation'
>>>>>>> origin/feature/frontend-integration
import { cn } from '../../utils/cn'
import { BrandMark } from './BrandMark'

function navItemClass(active, collapsed) {
  return cn(
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
    collapsed && 'justify-center px-2',
<<<<<<< HEAD
    active ? 'bg-mint text-primary' : 'text-ink hover:bg-canvas',
  )
}

function NavItem({ item, collapsed, onNavigate }) {
=======
    active ? 'bg-info-soft text-info' : 'text-muted hover:bg-surface hover:text-ink',
  )
}

function NavItem({ item, collapsed, onNavigate, depth = 0 }) {
>>>>>>> origin/feature/frontend-integration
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
<<<<<<< HEAD
      >
        {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
=======
        style={depth > 0 && !collapsed ? { paddingLeft: `${0.75 + depth * 0.5}rem` } : undefined}
      >
        {Icon ? <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" aria-hidden="true" /> : null}
>>>>>>> origin/feature/frontend-integration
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
<<<<<<< HEAD
        {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
=======
        {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : null}
>>>>>>> origin/feature/frontend-integration
        <span className="sr-only">{item.label}</span>
      </NavLink>
    )
  }

  return (
    <div>
<<<<<<< HEAD
      <div className={navItemClass(locationActive, false)}>
=======
      <div className={cn(navItemClass(locationActive, false), 'pr-1')}>
>>>>>>> origin/feature/frontend-integration
        <NavLink
          to={item.to}
          end={item.end !== false}
          onClick={onNavigate}
<<<<<<< HEAD
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
=======
          className={({ isActive }) =>
            cn('flex min-w-0 flex-1 items-center gap-3', isActive && 'text-info')
          }
        >
          {Icon ? <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" aria-hidden="true" /> : null}
>>>>>>> origin/feature/frontend-integration
          <span className="truncate">{item.label}</span>
        </NavLink>
        <button
          type="button"
<<<<<<< HEAD
          className="rounded-md p-1 hover:bg-surface"
=======
          className="rounded-md p-1 text-muted hover:bg-surface hover:text-ink"
>>>>>>> origin/feature/frontend-integration
          aria-expanded={open}
          aria-label={open ? `Collapse ${item.label}` : `Expand ${item.label}`}
          onClick={() => setOpen((value) => !value)}
        >
<<<<<<< HEAD
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      {open ? (
        <div className="mt-1 space-y-1 border-l border-line pl-3 ml-5">
          {item.children.map((child) => (
            <NavItem key={child.id} item={child} collapsed={false} onNavigate={onNavigate} />
=======
          {open ? (
            <ChevronDown className="h-4 w-4 transition-transform" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>
      </div>
      {open ? (
        <div className="mt-0.5 space-y-0.5 border-l border-line pl-2 ml-6">
          {item.children.map((child) => (
            <NavItem key={child.id} item={child} collapsed={false} onNavigate={onNavigate} depth={depth + 1} />
>>>>>>> origin/feature/frontend-integration
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function SidebarNav({ items, collapsed = false, onNavigate }) {
<<<<<<< HEAD
  return (
    <nav aria-label="Dashboard" className="space-y-1">
=======
  const sectioned = isSectionNavigation(items)

  if (sectioned) {
    const flatForCollapsed = flattenNavigationItems(items)

    if (collapsed) {
      return (
        <nav aria-label="Dashboard" className="space-y-0.5">
          {flatForCollapsed.map((item) => (
            <NavItem key={item.id} item={item} collapsed onNavigate={onNavigate} />
          ))}
        </nav>
      )
    }

    return (
      <nav aria-label="Dashboard" className="space-y-1">
        {items.map((section, sectionIndex) => (
          <div key={section.id} className={cn(sectionIndex > 0 && 'mt-5')}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              {section.sectionLabel}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavItem key={item.id} item={item} collapsed={false} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>
    )
  }

  return (
    <nav aria-label="Dashboard" className="space-y-0.5">
>>>>>>> origin/feature/frontend-integration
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
<<<<<<< HEAD
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface lg:flex',
        collapsed ? 'w-[4.75rem]' : 'w-64',
      )}
    >
      <div className={cn('border-b border-line px-3 py-4', collapsed && 'px-2')}>
        <BrandMark collapsed={collapsed} area={area} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
=======
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-canvas lg:flex',
        collapsed ? 'w-[4.75rem]' : 'w-64',
      )}
    >
      <div className={cn('border-b border-line bg-surface px-3 py-4', collapsed && 'px-2')}>
        <BrandMark collapsed={collapsed} area={area} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4">
>>>>>>> origin/feature/frontend-integration
        <SidebarNav items={items} collapsed={collapsed} />
      </div>
      {collapsed ? null : (
        <p className="border-t border-line px-4 py-3 text-xs leading-5 text-muted">
          Menu items follow your role. The API still enforces access.
        </p>
      )}
    </aside>
  )
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/feature/frontend-integration
