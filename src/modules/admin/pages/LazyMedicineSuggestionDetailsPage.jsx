import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MedicineSuggestionDetailsPage = lazy(() =>
  import('./MedicineSuggestionDetailsPage.jsx').then((m) => ({ default: m.MedicineSuggestionDetailsPage })),
)

export function LazyMedicineSuggestionDetailsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <MedicineSuggestionDetailsPage />
    </Suspense>
  )
}
