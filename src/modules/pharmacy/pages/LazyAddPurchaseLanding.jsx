import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const AddPurchaseLandingPage = lazy(() =>
  import('./AddPurchaseLandingPage.jsx').then((module) => ({ default: module.AddPurchaseLandingPage })),
)

export function LazyAddPurchaseLanding() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AddPurchaseLandingPage />
    </Suspense>
  )
}