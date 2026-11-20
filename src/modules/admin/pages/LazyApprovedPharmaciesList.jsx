import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const ApprovedPharmaciesList = lazy(() =>
  import('./ApprovedPharmaciesList.jsx').then((module) => ({ default: module.ApprovedPharmaciesList })),
)

export function LazyApprovedPharmaciesList() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ApprovedPharmaciesList />
    </Suspense>
  )
}
