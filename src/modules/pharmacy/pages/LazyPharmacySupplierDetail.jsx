import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacySupplierDetailPage = lazy(() =>
  import('./PharmacySupplierDetailPage.jsx').then((m) => ({ default: m.PharmacySupplierDetailPage })),
)

export function LazyPharmacySupplierDetail() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacySupplierDetailPage />
    </Suspense>
  )
}