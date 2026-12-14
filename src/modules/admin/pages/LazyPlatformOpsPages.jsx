import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PlatformSettingsPage = lazy(() => import('./PlatformSettingsPage.jsx').then((m) => ({ default: m.PlatformSettingsPage })))
const PlatformAnalyticsPage = lazy(() => import('./PlatformAnalyticsPage.jsx').then((m) => ({ default: m.PlatformAnalyticsPage })))
const AdminNotificationsPage = lazy(() =>
  import('./AdminNotificationsPage.jsx').then((m) => ({ default: m.AdminNotificationsPage })),
)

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
