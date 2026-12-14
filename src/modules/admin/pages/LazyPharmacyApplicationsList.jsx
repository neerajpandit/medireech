import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyApplicationsList = lazy(() =>
  import('./PharmacyApplicationsList.jsx').then((module) => ({ default: module.PharmacyApplicationsList })),
)

export function LazyPharmacyApplicationsList() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyApplicationsList />
    </Suspense>
  )
}
