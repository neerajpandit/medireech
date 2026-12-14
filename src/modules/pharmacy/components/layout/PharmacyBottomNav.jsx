import { LayoutDashboard, MoreHorizontal, Package, Receipt, CalendarClock } from 'lucide-react'
import { useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '../../../../utils/cn'
import {
  collectPharmacyMoreNavItems,
  PHARMACY_PRIMARY_TABS,
  pharmacyTabIsActive,
} from './pharmacyMobileNav'
import { PharmacyMoreNavSheet } from './PharmacyMoreNavSheet'

const TAB_ICONS = {
  'pharmacy-dashboard': LayoutDashboard,
  'pharmacy-reservations': CalendarClock,
  'pharmacy-counter-sale': Receipt,
  'pharmacy-inventory': Package,
}

export function PharmacyBottomNav({ navigationSections }) {
  const { pathname } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)

  const moreSections = useMemo(() => collectPharmacyMoreNavItems(navigationSections), [navigationSections])

  const moreActive = moreSections.some((section) =>
    section.items.some((item) => pharmacyTabIsActive(pathname, { to: item.to, end: item.end !== false })),
  )

  return (
    <>
      <nav
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:hidden',
          'pb-[max(0.5rem,env(safe-area-inset-bottom))]',
        )}
        aria-label="Pharmacy quick navigation"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PHARMACY_PRIMARY_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id]
            const active = pharmacyTabIsActive(pathname, tab)
            return (
              <li key={tab.id}>
                <NavLink
                  to={tab.to}
                  end={tab.end === true}
                  className={cn(
                    'flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium sm:text-xs',
                    active ? 'text-primary' : 'text-muted',
                  )}
                >
                  {Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
                  <span className="truncate">{tab.label}</span>
                </NavLink>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={cn(
                'flex min-h-[3.25rem] w-full flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium sm:text-xs',
                moreActive ? 'text-primary' : 'text-muted',
              )}
              aria-expanded={moreOpen}
            >
              <MoreHorizontal className="h-5 w-5 shrink-0" aria-hidden="true" />
              More
            </button>
          </li>
        </ul>
      </nav>

      <div className="lg:hidden">
        <PharmacyMoreNavSheet open={moreOpen} onClose={() => setMoreOpen(false)} sections={moreSections} />
      </div>
    </>
  )
}