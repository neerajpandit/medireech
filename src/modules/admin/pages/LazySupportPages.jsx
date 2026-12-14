import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const SupportTicketsPage = lazy(() =>
  import('./SupportTicketsPage.jsx').then((m) => ({ default: m.SupportTicketsPage })),
)
const SupportTicketDetailsPage = lazy(() =>
  import('./SupportTicketDetailsPage.jsx').then((m) => ({ default: m.SupportTicketDetailsPage })),
)

export function LazySupportTicketsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SupportTicketsPage />
    </Suspense>
  )
}

export function LazySupportTicketDetailsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SupportTicketDetailsPage />
    </Suspense>
  )
}
