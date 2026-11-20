import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SubmitMedicineSuggestionPage = lazy(() =>
  import('./SubmitMedicineSuggestionPage.jsx').then((m) => ({ default: m.SubmitMedicineSuggestionPage })),
)

export function LazySubmitMedicineSuggestionPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubmitMedicineSuggestionPage />
    </Suspense>
  )
}
