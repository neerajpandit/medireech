import { Outlet, useMatches } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { CustomerStickyCartBar } from '../components/CustomerStickyCartBar'
import { PublicFooter } from '../components/PublicFooter'
import { PublicHeader } from '../components/PublicHeader'
import { CustomerCartProvider, useCustomerCart } from '../hooks/useCustomerCart'
import { CustomerLocationProvider } from '../hooks/useCustomerLocation'
import { PrescriptionDraftProvider } from '../hooks/usePrescriptionDraft'

function CustomerMain({ hideChrome, hideStickyCartBar }) {
  const { count } = useCustomerCart()
  const stickyPadding = !hideChrome && !hideStickyCartBar && count > 0

  return (
    <>
      <main
        id="customer-main"
        className={cn('flex-1 overflow-x-hidden', stickyPadding && 'pb-24 md:pb-0')}
      >
        <Outlet />
      </main>
      {hideChrome || hideStickyCartBar ? null : <CustomerStickyCartBar />}
    </>
  )
}

export function CustomerLayout() {
  const matches = useMatches()
  const hideChrome = matches.some((match) => match.handle?.customerBare)
  const hideStickyCartBar = matches.some((match) => match.handle?.customerHideStickyCartBar)

  return (
    <CustomerLocationProvider>
      <CustomerCartProvider>
        <PrescriptionDraftProvider>
          <div className="flex min-h-screen flex-col bg-canvas text-ink">
            {hideChrome ? null : <PublicHeader />}
            <CustomerMain hideChrome={hideChrome} hideStickyCartBar={hideStickyCartBar} />
            {hideChrome ? null : <PublicFooter />}
          </div>
        </PrescriptionDraftProvider>
      </CustomerCartProvider>
    </CustomerLocationProvider>
  )
}