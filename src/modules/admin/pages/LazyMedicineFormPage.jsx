import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MedicineFormPage = lazy(() => import('./MedicineFormPage.jsx').then((m) => ({ default: m.MedicineFormPage })))

export function LazyMedicineFormPage({ mode = 'create' }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <MedicineFormPage mode={mode} />
    </Suspense>
  )
}
