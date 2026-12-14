import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AdminManagementPage = lazy(() => import('./AdminManagementPage.jsx').then((m) => ({ default: m.AdminManagementPage })))
const AdminUserDetailPage = lazy(() => import('./AdminUserDetailPage.jsx').then((m) => ({ default: m.AdminUserDetailPage })))
const CreateOpsAdminPage = lazy(() => import('./CreateOpsAdminPage.jsx').then((m) => ({ default: m.CreateOpsAdminPage })))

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
