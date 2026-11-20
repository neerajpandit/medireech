import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const ServiceAreasPage = lazy(() => import('./ServiceAreasPage.jsx').then((m) => ({ default: m.ServiceAreasPage })))
const ServiceAreaDetailPage = lazy(() =>
  import('./ServiceAreaDetailPage.jsx').then((m) => ({ default: m.ServiceAreaDetailPage })),
)
const ServiceAreaFormPage = lazy(() => import('./ServiceAreaFormPage.jsx').then((m) => ({ default: m.ServiceAreaFormPage })))

export function LazyServiceAreasPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ServiceAreasPage />
    </Suspense>
  )
}

export function LazyServiceAreaDetailPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ServiceAreaDetailPage />
    </Suspense>
  )
}

export function LazyServiceAreaFormPage({ mode = 'create' }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <ServiceAreaFormPage mode={mode} />
    </Suspense>
  )
}
