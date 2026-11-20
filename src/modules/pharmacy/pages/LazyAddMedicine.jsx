import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AddMedicinePage = lazy(() =>
  import('./AddMedicinePage.jsx').then((module) => ({ default: module.AddMedicinePage })),
)

export function LazyAddMedicine() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AddMedicinePage />
    </Suspense>
  )
}
