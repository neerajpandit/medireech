import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { filterNavigation } from '../../utils/navigation'
<<<<<<< HEAD
import { MobileSidebar } from './MobileSidebar'
import { Sidebar } from './Sidebar'
import { TopNavbar } from './TopNavbar'
=======
import { PharmacyBottomNav } from '../../modules/pharmacy/components/layout/PharmacyBottomNav'
import { MobileSidebar } from './MobileSidebar'
import { Sidebar } from './Sidebar'
import { TopNavbar } from './TopNavbar'
import { cn } from '../../utils/cn'
>>>>>>> origin/feature/frontend-integration

const COLLAPSE_KEY = 'medireech.sidebarCollapsed'

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === 'true'
  } catch {
    return false
  }
}

export function DashboardLayout({ navigation, area }) {
  const user = useAuth()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const items = filterNavigation(navigation, user?.role)
<<<<<<< HEAD
=======
  const isPharmacy = area === 'Pharmacy'
>>>>>>> origin/feature/frontend-integration

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current
      try {
        localStorage.setItem(COLLAPSE_KEY, String(next))
      } catch {
        // Ignore storage failures. The in-memory toggle still works.
      }
      return next
    })
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Sidebar items={items} collapsed={collapsed} area={area} />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} items={items} area={area} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar
          collapsed={collapsed}
          onSidebarToggle={toggleCollapsed}
          onMenuClick={() => setMobileOpen(true)}
<<<<<<< HEAD
        />
        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
=======
          area={area}
        />
        <main
          id="main-content"
          className={cn(
            'mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8',
            isPharmacy && 'max-lg:pb-[calc(4.25rem+env(safe-area-inset-bottom))]',
          )}
        >
          <Outlet />
        </main>
        {isPharmacy ? <PharmacyBottomNav navigationSections={items} /> : null}
>>>>>>> origin/feature/frontend-integration
      </div>
    </div>
  )
}
