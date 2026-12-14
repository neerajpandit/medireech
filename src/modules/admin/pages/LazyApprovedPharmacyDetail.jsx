import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const ApprovedPharmacyDetail = lazy(() =>
  import('./ApprovedPharmacyDetail.jsx').then((module) => ({ default: module.ApprovedPharmacyDetail })),
)

export function LazyApprovedPharmacyDetail() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ApprovedPharmacyDetail />
    </Suspense>
  )
}
