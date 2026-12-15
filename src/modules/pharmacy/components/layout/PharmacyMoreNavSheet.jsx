import { NavLink } from 'react-router-dom'
import { Drawer } from '../../../../components/ui/Drawer'
import { cn } from '../../../../utils/cn'
export function PharmacyMoreNavSheet({ open, onClose, sections, onNavigate }) {
  return (
    <Drawer
      open={open}
      title="More"
      description="Other pharmacy sections"
      onClose={onClose}
      side="right"
      layout="nav"
    >
      <nav className="space-y-5" aria-label="More pharmacy sections">
        {sections.map((section) => (
          <div key={section.sectionLabel}>
            <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              {section.sectionLabel}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.to}
                      end={item.end !== false}
                      onClick={() => {
                        onNavigate?.()
                        onClose()
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
                          isActive ? 'bg-info-soft text-info' : 'text-ink hover:bg-canvas',
                        )
                      }
                    >
                      {Icon ? <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" aria-hidden="true" /> : null}
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <p className="mt-6 text-xs text-muted">You can also open the full menu with the ☰ button in the header.</p>
    </Drawer>
  )
}