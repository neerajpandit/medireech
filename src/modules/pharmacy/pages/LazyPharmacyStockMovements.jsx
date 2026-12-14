import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyStockMovementsPage = lazy(() =>
  import('./PharmacyStockMovementsPage.jsx').then((module) => ({
    default: module.PharmacyStockMovementsPage,
  })),
)

export function LazyPharmacyStockMovements() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyStockMovementsPage />
    </Suspense>
  )
}
