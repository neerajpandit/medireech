import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AdminManagementPage = lazy(() =>
  import('./AdminManagementPage.jsx').then((m) => ({ default: m.AdminManagementPage })),
)
const AdminUserDetailPage = lazy(() =>
  import('./AdminUserDetailPage.jsx').then((m) => ({ default: m.AdminUserDetailPage })),
)
const CreateOpsAdminPage = lazy(() =>
  import('./CreateOpsAdminPage.jsx').then((m) => ({ default: m.CreateOpsAdminPage })),
)
const AuditLogsPage = lazy(() => import('./AuditLogsPage.jsx').then((m) => ({ default: m.AuditLogsPage })))
const AuditLogDetailPage = lazy(() =>
  import('./AuditLogDetailPage.jsx').then((m) => ({ default: m.AuditLogDetailPage })),
)
const PlatformSettingsPage = lazy(() =>
  import('./PlatformSettingsPage.jsx').then((m) => ({ default: m.PlatformSettingsPage })),
)
const PlatformAnalyticsPage = lazy(() =>
  import('./PlatformAnalyticsPage.jsx').then((m) => ({ default: m.PlatformAnalyticsPage })),
)
const AdminNotificationsPage = lazy(() =>
  import('./AdminNotificationsPage.jsx').then((m) => ({ default: m.AdminNotificationsPage })),
)

export function LazyAdminManagementPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminManagementPage />
    </Suspense>
  )
}

export function LazyAdminUserDetailPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminUserDetailPage />
    </Suspense>
  )
}

export function LazyCreateOpsAdminPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <CreateOpsAdminPage />
    </Suspense>
  )
}

export function LazyAuditLogsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AuditLogsPage />
    </Suspense>
  )
}

export function LazyAuditLogDetailPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AuditLogDetailPage />
    </Suspense>
  )
}

export function LazyPlatformSettingsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PlatformSettingsPage />
    </Suspense>
  )
}

export function LazyPlatformAnalyticsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PlatformAnalyticsPage />
    </Suspense>
  )
}

export function LazyAdminNotificationsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminNotificationsPage />
    </Suspense>
  )
}
