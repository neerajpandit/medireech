import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const ApprovedPharmacyEdit = lazy(() =>
  import('./ApprovedPharmacyEdit.jsx').then((module) => ({ default: module.ApprovedPharmacyEdit })),
)

export function LazyApprovedPharmacyEdit() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ApprovedPharmacyEdit />
    </Suspense>
  )
}
