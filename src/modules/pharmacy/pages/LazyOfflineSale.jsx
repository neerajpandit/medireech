import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const OfflineSalePage = lazy(() =>
  import('./OfflineSalePage.jsx').then((module) => ({ default: module.OfflineSalePage })),
)

export function LazyOfflineSale() {
  return (
    <Suspense fallback={<PageFallback />}>
      <OfflineSalePage />
    </Suspense>
  )
}