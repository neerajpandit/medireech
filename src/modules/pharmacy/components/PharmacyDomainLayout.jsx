import { Outlet } from 'react-router-dom'
import { InventoryProvider } from '../context/InventoryProvider'
import { PharmacyReservationsProvider } from '../context/PharmacyReservationsProvider'
<<<<<<< HEAD
=======
import { SuppliersProvider } from '../context/SuppliersProvider'
>>>>>>> origin/feature/frontend-integration

/** Shared domain providers for pharmacy dashboard, inventory, and reservations. */
export function PharmacyDomainLayout() {
  return (
    <InventoryProvider>
<<<<<<< HEAD
      <PharmacyReservationsProvider>
        <Outlet />
      </PharmacyReservationsProvider>
=======
      <SuppliersProvider>
        <PharmacyReservationsProvider>
          <Outlet />
        </PharmacyReservationsProvider>
      </SuppliersProvider>
>>>>>>> origin/feature/frontend-integration
    </InventoryProvider>
  )
}
