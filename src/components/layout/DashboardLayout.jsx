import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { filterNavigation } from '../../utils/navigation'
import { MobileSidebar } from './MobileSidebar'
import { Sidebar } from './Sidebar'
import { TopNavbar } from './TopNavbar'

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
        />
        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
