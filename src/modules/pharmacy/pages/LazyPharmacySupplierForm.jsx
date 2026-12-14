import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacySupplierFormPage = lazy(() =>
  import('./PharmacySupplierFormPage.jsx').then((m) => ({ default: m.PharmacySupplierFormPage })),
)

export function LazyPharmacySupplierNew() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacySupplierFormPage mode="create" />
    </Suspense>
  )
}

export function LazyPharmacySupplierEdit() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacySupplierFormPage mode="edit" />
    </Suspense>
  )
}