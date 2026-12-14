import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SuspendedPharmaciesList = lazy(() =>
  import('./SuspendedPharmaciesList.jsx').then((module) => ({ default: module.SuspendedPharmaciesList })),
)

export function LazySuspendedPharmaciesList() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SuspendedPharmaciesList />
    </Suspense>
  )
}
