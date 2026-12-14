import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MedicineDetailsPage = lazy(() =>
  import('./MedicineDetailsPage.jsx').then((m) => ({ default: m.MedicineDetailsPage })),
)

export function LazyMedicineDetailsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <MedicineDetailsPage />
    </Suspense>
  )
}
