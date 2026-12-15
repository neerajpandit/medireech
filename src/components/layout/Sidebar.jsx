import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { childIsActive, flattenNavigationItems, isSectionNavigation } from '../../utils/navigation'
import { cn } from '../../utils/cn'
import { BrandMark } from './BrandMark'

function navItemClass(active, collapsed) {
  return cn(
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
    collapsed && 'justify-center px-2',
    active ? 'bg-info-soft text-info' : 'text-muted hover:bg-surface hover:text-ink',
  )
}

function NavItem({ item, collapsed, onNavigate, depth = 0 }) {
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
        style={depth > 0 && !collapsed ? { paddingLeft: `${0.75 + depth * 0.5}rem` } : undefined}
      >
        {Icon ? <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" aria-hidden="true" /> : null}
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
        {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" /> : null}
        <span className="sr-only">{item.label}</span>
      </NavLink>
    )
  }

  return (
    <div>
      <div className={cn(navItemClass(locationActive, false), 'pr-1')}>
        <NavLink
          to={item.to}
          end={item.end !== false}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn('flex min-w-0 flex-1 items-center gap-3', isActive && 'text-info')
          }
        >
          {Icon ? <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" aria-hidden="true" /> : null}
          <span className="truncate">{item.label}</span>
        </NavLink>
        <button
          type="button"
          className="rounded-md p-1 text-muted hover:bg-surface hover:text-ink"
          aria-expanded={open}
          aria-label={open ? `Collapse ${item.label}` : `Expand ${item.label}`}
          onClick={() => setOpen((value) => !value)}
        >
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
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function SidebarNav({ items, collapsed = false, onNavigate }) {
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
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-canvas lg:flex',
        collapsed ? 'w-[4.75rem]' : 'w-64',
      )}
    >
      <div className={cn('border-b border-line bg-surface px-3 py-4', collapsed && 'px-2')}>
        <BrandMark collapsed={collapsed} area={area} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4">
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
