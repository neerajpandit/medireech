import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const CustomersPage = lazy(() =>
  import('./CustomersPage.jsx').then((module) => ({ default: module.CustomersPage })),
)

export function LazyCustomersPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <CustomersPage />
    </Suspense>
  )
}
