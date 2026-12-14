import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyNotificationsPage = lazy(() =>
  import('./PharmacyNotificationsPage.jsx').then((m) => ({ default: m.PharmacyNotificationsPage })),
)

export function LazyPharmacyNotificationsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyNotificationsPage />
    </Suspense>
  )
}
