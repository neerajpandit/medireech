import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyReservations = lazy(() =>
  import('./PharmacyReservations.jsx').then((module) => ({ default: module.PharmacyReservations })),
)

export function LazyPharmacyReservations() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyReservations />
    </Suspense>
  )
}
