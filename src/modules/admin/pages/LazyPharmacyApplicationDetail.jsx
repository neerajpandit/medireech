import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyApplicationDetail = lazy(() =>
  import('./PharmacyApplicationDetail.jsx').then((module) => ({ default: module.PharmacyApplicationDetail })),
)

export function LazyPharmacyApplicationDetail() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyApplicationDetail />
    </Suspense>
  )
}
