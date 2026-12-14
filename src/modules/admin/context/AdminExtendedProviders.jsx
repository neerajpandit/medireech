import { AdminManagementProvider, useAdminManagement } from './AdminManagementProvider'
import { PlatformSettingsProvider } from './PlatformSettingsProvider'
import { ServiceAreasProvider } from './ServiceAreasProvider'
import { SupportTicketsProvider } from './SupportTicketsProvider'

function AdminExtendedInner({ children }) {
  const { appendAuditLog } = useAdminManagement()
  return (
    <SupportTicketsProvider appendAudit={appendAuditLog}>
      <ServiceAreasProvider appendAudit={appendAuditLog}>
        <PlatformSettingsProvider appendAudit={appendAuditLog}>{children}</PlatformSettingsProvider>
      </ServiceAreasProvider>
    </SupportTicketsProvider>
  )
}

export function AdminExtendedProviders({ children }) {
  return (
    <AdminManagementProvider>
      <AdminExtendedInner>{children}</AdminExtendedInner>
    </AdminManagementProvider>
  )
}
