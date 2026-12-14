import { Outlet } from 'react-router-dom'
import { InventoryProvider } from '../context/InventoryProvider'
import { PharmacyReservationsProvider } from '../context/PharmacyReservationsProvider'
import { SuppliersProvider } from '../context/SuppliersProvider'

/** Shared domain providers for pharmacy dashboard, inventory, and reservations. */
export function PharmacyDomainLayout() {
  return (
    <InventoryProvider>
      <SuppliersProvider>
        <PharmacyReservationsProvider>
          <Outlet />
        </PharmacyReservationsProvider>
      </SuppliersProvider>
    </InventoryProvider>
  )
}
