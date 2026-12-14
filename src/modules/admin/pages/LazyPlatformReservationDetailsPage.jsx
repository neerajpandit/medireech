import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PlatformReservationDetailsPage = lazy(() =>
  import('./PlatformReservationDetailsPage.jsx').then((m) => ({ default: m.PlatformReservationDetailsPage })),
)

export function LazyPlatformReservationDetailsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PlatformReservationDetailsPage />
    </Suspense>
  )
}
