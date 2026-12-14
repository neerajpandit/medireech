import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MedicineSuggestionsPage = lazy(() =>
  import('./MedicineSuggestionsPage.jsx').then((m) => ({ default: m.MedicineSuggestionsPage })),
)

export function LazyMedicineSuggestionsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <MedicineSuggestionsPage />
    </Suspense>
  )
}
