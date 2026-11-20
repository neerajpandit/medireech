import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PlatformReservationsPage = lazy(() =>
  import('./PlatformReservationsPage.jsx').then((m) => ({ default: m.PlatformReservationsPage })),
)

export function LazyPlatformReservationsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PlatformReservationsPage />
    </Suspense>
  )
}
