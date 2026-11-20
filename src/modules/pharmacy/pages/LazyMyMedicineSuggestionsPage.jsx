import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MyMedicineSuggestionsPage = lazy(() =>
  import('./MyMedicineSuggestionsPage.jsx').then((m) => ({ default: m.MyMedicineSuggestionsPage })),
)

export function LazyMyMedicineSuggestionsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <MyMedicineSuggestionsPage />
    </Suspense>
  )
}
