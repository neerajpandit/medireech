import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyProfilePage = lazy(() =>
  import('./PharmacyProfilePage.jsx').then((m) => ({ default: m.PharmacyProfilePage })),
)

export function LazyPharmacyProfilePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyProfilePage />
    </Suspense>
  )
}
