import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyStaffPage = lazy(() =>
  import('./PharmacyStaffPage.jsx').then((m) => ({ default: m.PharmacyStaffPage })),
)

export function LazyPharmacyStaffPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyStaffPage />
    </Suspense>
  )
}
