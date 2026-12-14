import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyOwnerDetail = lazy(() =>
  import('./PharmacyOwnerDetail.jsx').then((module) => ({ default: module.PharmacyOwnerDetail })),
)

export function LazyPharmacyOwnerDetail() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyOwnerDetail />
    </Suspense>
  )
}
