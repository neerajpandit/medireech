import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyCataloguePage = lazy(() =>
  import('./PharmacyCataloguePage.jsx').then((m) => ({ default: m.PharmacyCataloguePage })),
)

export function LazyPharmacyCataloguePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyCataloguePage />
    </Suspense>
  )
}
