import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyReports = lazy(() =>
  import('./PharmacyReports.jsx').then((module) => ({ default: module.PharmacyReports })),
)

export function LazyPharmacyReports() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyReports />
    </Suspense>
  )
}
