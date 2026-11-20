import { Outlet } from 'react-router-dom'
import { InventoryProvider } from '../context/InventoryProvider'
import { PharmacyReservationsProvider } from '../context/PharmacyReservationsProvider'

/** Shared domain providers for pharmacy dashboard, inventory, and reservations. */
export function PharmacyDomainLayout() {
  return (
    <InventoryProvider>
      <PharmacyReservationsProvider>
        <Outlet />
      </PharmacyReservationsProvider>
    </InventoryProvider>
  )
}
