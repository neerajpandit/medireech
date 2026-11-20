import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyOwnersList = lazy(() =>
  import('./PharmacyOwnersList.jsx').then((module) => ({ default: module.PharmacyOwnersList })),
)

export function LazyPharmacyOwnersList() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyOwnersList />
    </Suspense>
  )
}
