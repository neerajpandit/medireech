import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SupplierPurchasesPage = lazy(() =>
  import('./SupplierPurchasesPage.jsx').then((module) => ({ default: module.SupplierPurchasesPage })),
)

export function LazySupplierPurchases() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SupplierPurchasesPage />
    </Suspense>
  )
}