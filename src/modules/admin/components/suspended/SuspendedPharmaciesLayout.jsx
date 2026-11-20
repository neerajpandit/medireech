import { Outlet } from 'react-router-dom'
import { ApprovedPharmaciesProvider } from '../../context/ApprovedPharmaciesProvider'

export function SuspendedPharmaciesLayout() {
  return (
    <ApprovedPharmaciesProvider>
      <Outlet />
    </ApprovedPharmaciesProvider>
  )
}
