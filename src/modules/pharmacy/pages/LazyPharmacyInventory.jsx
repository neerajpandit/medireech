import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyInventoryOverview = lazy(() =>
  import('./PharmacyInventoryOverview.jsx').then((module) => ({
    default: module.PharmacyInventoryOverview,
  })),
)

export function LazyPharmacyInventory() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyInventoryOverview />
    </Suspense>
  )
}
