import { Outlet, useLocation } from 'react-router-dom'
import { InventorySubnav } from './InventorySubnav'

function shouldShowInventorySubnav(pathname) {
  return pathname === '/pharmacy/inventory' || pathname === '/pharmacy/inventory/movements'
}

export function InventoryLayout() {
  const location = useLocation()

  return (
    <div>
      {shouldShowInventorySubnav(location.pathname) ? <InventorySubnav /> : null}
      <Outlet />
    </div>
  )
}
