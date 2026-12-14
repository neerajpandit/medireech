import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AuditLogsPage = lazy(() => import('./AuditLogsPage.jsx').then((m) => ({ default: m.AuditLogsPage })))
const AuditLogDetailPage = lazy(() => import('./AuditLogDetailPage.jsx').then((m) => ({ default: m.AuditLogDetailPage })))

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
