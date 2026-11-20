import { Drawer } from '../ui/Drawer'
import { SidebarNav } from './Sidebar'

export function MobileSidebar({ open, onClose, items, area }) {
  return (
    <Drawer open={open} title="MediReech" description={area} onClose={onClose} side="left">
      <SidebarNav items={items} onNavigate={onClose} />
      <p className="mt-6 text-xs leading-5 text-muted">
        Menu items follow your role. The API still enforces access.
      </p>
    </Drawer>
  )
}
