import { Outlet } from 'react-router-dom'
import { ApprovedPharmaciesProvider } from '../../context/ApprovedPharmaciesProvider'

export function ApprovedPharmaciesLayout() {
  return (
    <ApprovedPharmaciesProvider>
      <Outlet />
    </ApprovedPharmaciesProvider>
  )
}
