import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const CustomerDetailsPage = lazy(() =>
  import('./CustomerDetailsPage.jsx').then((module) => ({ default: module.CustomerDetailsPage })),
)

export function LazyCustomerDetailsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <CustomerDetailsPage />
    </Suspense>
  )
}
