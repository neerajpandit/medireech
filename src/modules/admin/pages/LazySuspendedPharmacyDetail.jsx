import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SuspendedPharmacyDetail = lazy(() =>
  import('./SuspendedPharmacyDetail.jsx').then((module) => ({ default: module.SuspendedPharmacyDetail })),
)

export function LazySuspendedPharmacyDetail() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SuspendedPharmacyDetail />
    </Suspense>
  )
}
