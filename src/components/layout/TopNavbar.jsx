import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Input } from '../ui/Input'
import { Breadcrumb } from './Breadcrumb'
import { NotificationMenu } from '../../features/notifications/NotificationMenu'
import { ProfileMenu } from '../../features/profile/ProfileMenu'
<<<<<<< HEAD

export function TopNavbar({ collapsed, onSidebarToggle, onMenuClick }) {
=======
import { PharmacyKeyboardShortcuts } from './PharmacyKeyboardShortcuts'

export function TopNavbar({ collapsed, onSidebarToggle, onMenuClick, area }) {
>>>>>>> origin/feature/frontend-integration
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_minmax(14rem,22rem)_auto]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas lg:hidden"
            aria-label="Open navigation"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="hidden h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onSidebarToggle}
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
        </div>
        <div className="min-w-0">
          <Breadcrumb variant="current" />
        </div>
        <div className="flex items-center justify-end gap-1">
<<<<<<< HEAD
=======
          {area === 'Pharmacy' ? <PharmacyKeyboardShortcuts /> : null}
>>>>>>> origin/feature/frontend-integration
          <NotificationMenu />
          <ProfileMenu />
        </div>
        <form
<<<<<<< HEAD
          className="col-span-3 lg:col-span-1 lg:col-start-3 lg:row-start-1"
=======
          className="hidden lg:block lg:col-span-1 lg:col-start-3 lg:row-start-1"
>>>>>>> origin/feature/frontend-integration
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <Input type="search" name="q" aria-label="Search" placeholder="Search is not connected yet" autoComplete="off" />
        </form>
      </div>
    </header>
  )
}
