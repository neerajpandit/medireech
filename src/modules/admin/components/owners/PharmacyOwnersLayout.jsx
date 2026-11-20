import { Outlet } from 'react-router-dom'
import { useAdminManagement } from '../../context/AdminManagementProvider'
import { PharmacyOwnersProvider } from '../../context/PharmacyOwnersProvider'

export function PharmacyOwnersLayout() {
  const { appendAuditLog } = useAdminManagement()

  return (
    <PharmacyOwnersProvider appendAudit={appendAuditLog}>
      <Outlet />
    </PharmacyOwnersProvider>
  )
}
