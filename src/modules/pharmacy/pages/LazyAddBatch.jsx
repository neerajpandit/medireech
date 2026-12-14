import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AddBatchPage = lazy(() =>
  import('./AddBatchPage.jsx').then((module) => ({ default: module.AddBatchPage })),
)

export function LazyAddBatch() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AddBatchPage />
    </Suspense>
  )
}
