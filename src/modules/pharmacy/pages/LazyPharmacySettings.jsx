import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacySettings = lazy(() =>
  import('./PharmacySettings.jsx').then((module) => ({ default: module.PharmacySettings })),
)

export function LazyPharmacySettings() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacySettings />
    </Suspense>
  )
}
