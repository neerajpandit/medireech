import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Drawer } from '../../../../components/ui/Drawer'
import { ErrorState } from '../../../../components/feedback/ErrorState'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { formatCurrency, formatDate, formatDateTime } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { pharmacyApi } from '../../../../services/pharmacyApi'

export function SupplierPurchaseDetailDrawer({ open, purchaseId, supplierName, onClose }) {
  const [purchase, setPurchase] = useState(null)
  const [state, setState] = useState({ status: 'idle', error: null })

  useEffect(() => {
    if (!open || !purchaseId) {
      setPurchase(null)
      return
    }

    setState({ status: 'loading', error: null })
    pharmacyApi
      .getSupplierPurchase(purchaseId)
      .then((data) => {
        setPurchase(data.purchase)
        setState({ status: 'success', error: null })
      })
      .catch((error) => {
        setState({ status: 'error', error: error.message ?? 'Could not load receipt' })
      })
  }, [open, purchaseId])

  const displaySupplier = purchase?.supplierName || supplierName || 'Supplier'

  return (
    <Drawer
      open={open}
      layout="panel"
      side="right"
      title={purchase?.receiptNumber ?? 'Purchase receipt'}
      description={purchase ? `${displaySupplier} · ${purchase.invoiceNumber || 'No invoice number'}` : 'Loading…'}
      onClose={onClose}
    >
      {state.status === 'loading' ? <Skeleton className="h-40 w-full" /> : null}
      {state.status === 'error' ? <ErrorState description={state.error} /> : null}
      {state.status === 'success' && purchase ? (
        <div className="space-y-4 text-sm">
          <p className="rounded-xl border border-line bg-canvas/50 p-3">
            {purchase.supplierId ? (
              <Link to={routePaths.pharmacy.supplierDetail(purchase.supplierId)} className="font-semibold text-ink hover:text-primary">
                {displaySupplier}
              </Link>
            ) : (
              <span className="font-semibold text-ink">{displaySupplier}</span>
            )}
            {purchase.supplierGstin ? <span className="mt-1 block text-xs text-muted">GSTIN {purchase.supplierGstin}</span> : null}
          </p>

          <dl className="grid gap-2 rounded-lg border border-line p-3">
            <Row label="Recorded" value={formatDateTime(purchase.createdAt)} />
            {purchase.invoiceDate ? <Row label="Invoice date" value={formatDate(purchase.invoiceDate)} /> : null}
            {purchase.placedOrderId ? <Row label="Order ref" value={purchase.placedOrderId} /> : null}
            <Row label="Net payable" value={formatCurrency(purchase.netPayable)} strong />
          </dl>

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Line items</h3>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2 pr-2">Medicine / batch</th>
                  <th className="py-2 px-1 text-right">Rcvd</th>
                  <th className="py-2 px-1 text-right">Returnable</th>
                  <th className="py-2 pl-1 text-right">Rate</th>
                </tr>
              </thead>
              <tbody>
                {purchase.lines.map((line) => (
                  <tr key={line.id || `${line.batchId}-${line.medicineName}`} className="border-b border-line/60 align-top">
                    <td className="py-2 pr-2">
                      <p className="font-medium text-ink">{line.medicineName}</p>
                      <p className="text-xs text-muted">
                        Batch {line.batchNumber} · exp {formatDate(line.expiryDate)}
                      </p>
                    </td>
                    <td className="py-2 px-1 text-right tabular-nums">{line.physicalQuantity}</td>
                    <td className="py-2 px-1 text-right tabular-nums text-success">{line.returnableQuantity ?? '—'}</td>
                    <td className="py-2 pl-1 text-right tabular-nums">
                      {line.purchaseRate != null ? formatCurrency(line.purchaseRate) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs leading-relaxed text-muted">
            Returnable quantity reflects stock still available on each batch. Supplier returns will debit this batch when
            that workflow is enabled.
          </p>
        </div>
      ) : null}
    </Drawer>
  )
}

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'font-semibold text-ink' : ''}`}>
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}