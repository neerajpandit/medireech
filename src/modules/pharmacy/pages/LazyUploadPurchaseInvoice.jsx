import { lazy, Suspense } from 'react'
import { PageFallback } from '../../../components/layout/PageFallback'

const UploadPurchaseInvoicePage = lazy(() =>
  import('./UploadPurchaseInvoicePage.jsx').then((module) => ({ default: module.UploadPurchaseInvoicePage })),
)

export function LazyUploadPurchaseInvoice() {
  return (
    <Suspense fallback={<PageFallback />}>
      <UploadPurchaseInvoicePage />
    </Suspense>
  )
}