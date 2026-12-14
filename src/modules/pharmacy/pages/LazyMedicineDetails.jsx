import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MedicineDetailsPage = lazy(() =>
  import('./MedicineDetailsPage.jsx').then((module) => ({ default: module.MedicineDetailsPage })),
)

export function LazyMedicineDetails() {
  return (
    <Suspense fallback={<PageFallback />}>
      <MedicineDetailsPage />
    </Suspense>
  )
}
