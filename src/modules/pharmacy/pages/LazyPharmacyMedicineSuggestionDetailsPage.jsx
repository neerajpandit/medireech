import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const PharmacyMedicineSuggestionDetailsPage = lazy(() =>
  import('./PharmacyMedicineSuggestionDetailsPage.jsx').then((m) => ({
    default: m.PharmacyMedicineSuggestionDetailsPage,
  })),
)

export function LazyPharmacyMedicineSuggestionDetailsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <PharmacyMedicineSuggestionDetailsPage />
    </Suspense>
  )
}
