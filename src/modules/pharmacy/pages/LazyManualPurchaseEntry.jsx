import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const ManualPurchaseEntryPage = lazy(() =>
  import('./ManualPurchaseEntryPage.jsx').then((module) => ({ default: module.ManualPurchaseEntryPage })),
)

export function LazyManualPurchaseEntry() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ManualPurchaseEntryPage />
    </Suspense>
  )
}