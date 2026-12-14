import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyDashboard = lazy(() =>
  import('./PharmacyDashboard.jsx').then((module) => ({ default: module.PharmacyDashboard })),
)

export function LazyPharmacyDashboard() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyDashboard />
    </Suspense>
  )
}
