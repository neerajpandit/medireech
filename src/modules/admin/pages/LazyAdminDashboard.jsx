import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AdminDashboard = lazy(() =>
  import('./AdminDashboard.jsx').then((module) => ({ default: module.AdminDashboard })),
)

export function LazyAdminDashboard() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminDashboard />
    </Suspense>
  )
}
