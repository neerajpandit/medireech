import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyReactivation = lazy(() =>
  import('./PharmacyReactivation.jsx').then((module) => ({ default: module.PharmacyReactivation })),
)

export function LazyPharmacyReactivation() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyReactivation />
    </Suspense>
  )
}
