import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const MedicinesPage = lazy(() => import('./MedicinesPage.jsx').then((m) => ({ default: m.MedicinesPage })))

export function LazyMedicinesPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <MedicinesPage />
    </Suspense>
  )
}
