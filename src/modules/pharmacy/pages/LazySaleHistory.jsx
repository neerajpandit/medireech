import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SaleHistoryPage = lazy(() =>
  import('./SaleHistoryPage.jsx').then((module) => ({ default: module.SaleHistoryPage })),
)

export function LazySaleHistory() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SaleHistoryPage />
    </Suspense>
  )
}