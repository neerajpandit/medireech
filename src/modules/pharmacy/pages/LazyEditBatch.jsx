import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const EditBatchPage = lazy(() =>
  import('./EditBatchPage.jsx').then((module) => ({ default: module.EditBatchPage })),
)

export function LazyEditBatch() {
  return (
    <Suspense fallback={<PageFallback />}>
      <EditBatchPage />
    </Suspense>
  )
}
