import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const CreateOwnerInvitationPage = lazy(() =>
  import('./CreateOwnerInvitationPage.jsx').then((module) => ({ default: module.CreateOwnerInvitationPage })),
)

export function LazyCreateOwnerInvitation() {
  return (
    <Suspense fallback={<PageFallback />}>
      <CreateOwnerInvitationPage />
    </Suspense>
  )
}
