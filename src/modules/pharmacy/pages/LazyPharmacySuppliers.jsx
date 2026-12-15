import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacySuppliersPage = lazy(() =>
  import('./PharmacySuppliersPage.jsx').then((m) => ({ default: m.PharmacySuppliersPage })),
)

export function LazyPharmacySuppliers() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacySuppliersPage />
    </Suspense>
  )
}