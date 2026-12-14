import { Printer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ErrorState } from '../../../../components/feedback/ErrorState'
import { Drawer } from '../../../../components/ui/Drawer'
import { Button } from '../../../../components/ui/Button'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { formatCurrency, formatDateTime } from '../../../../utils/format'
import { pharmacyApi } from '../../../../services/pharmacyApi'
import { mapSaleFromApi } from '../../utils/saleMappers'
import { OfflineSaleBillReceipt } from './OfflineSaleBillReceipt'

export function SaleDetailDrawer({ open, saleId, pharmacyName, onClose }) {
  const [sale, setSale] = useState(null)
  const [state, setState] = useState({ status: 'idle', error: null })

  useEffect(() => {
    if (!open || !saleId) {
      setSale(null)
      setState({ status: 'idle', error: null })
      return
    }

    setState({ status: 'loading', error: null })
    pharmacyApi
      .getOfflineSale(saleId)
      .then((data) => {
        setSale(mapSaleFromApi(data.sale))
        setState({ status: 'success', error: null })
      })
      .catch((error) => {
        setState({ status: 'error', error: error.message ?? 'Could not load bill' })
      })
  }, [open, saleId])

  return (
    <Drawer
      open={open}
      layout="panel"
      side="right"
      title={sale?.billNumber ?? 'Sale bill'}
      description={sale ? `${sale.patientName} · ${formatCurrency(sale.grandTotal)}` : 'Loading bill…'}
      onClose={onClose}
    >
      {state.status === 'loading' ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : null}
      {state.status === 'error' ? <ErrorState description={state.error} /> : null}
      {state.status === 'success' && sale ? (
        <div className="space-y-4">
          <p className="text-sm text-muted">{formatDateTime(sale.createdAt)}</p>
          <OfflineSaleBillReceipt sale={sale} pharmacyName={pharmacyName} />
          <Button type="button" variant="secondary" className="w-full print:hidden" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden />
            Print bill
          </Button>
        </div>
      ) : null}
    </Drawer>
  )
}