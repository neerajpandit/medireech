import { Drawer } from '../ui/Drawer'
import { SidebarNav } from './Sidebar'

export function MobileSidebar({ open, onClose, items, area }) {
  return (
<<<<<<< HEAD
    <Drawer open={open} title="MediReech" description={area} onClose={onClose} side="left">
=======
    <Drawer open={open} title="MediReach" description={area} onClose={onClose} side="left">
>>>>>>> origin/feature/frontend-integration
      <SidebarNav items={items} onNavigate={onClose} />
      <p className="mt-6 text-xs leading-5 text-muted">
        Menu items follow your role. The API still enforces access.
      </p>
    </Drawer>
  )
}
