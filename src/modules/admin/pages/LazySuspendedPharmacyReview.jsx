import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SuspendedPharmacyReview = lazy(() =>
  import('./SuspendedPharmacyReview.jsx').then((module) => ({ default: module.SuspendedPharmacyReview })),
)

export function LazySuspendedPharmacyReview() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SuspendedPharmacyReview />
    </Suspense>
  )
}
