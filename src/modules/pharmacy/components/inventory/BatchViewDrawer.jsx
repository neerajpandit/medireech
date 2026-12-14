import { Button } from '../../../../components/ui/Button'
import { Drawer } from '../../../../components/ui/Drawer'
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { BatchStatusBadge } from './BatchStatusBadge'
import { ExpiryStatusBadge } from './ExpiryStatusBadge'

export function BatchViewDrawer({ open, batch, medicine, canManage = false, onClose, onAdjust }) {
  if (!batch) return null

  const showQuarantine = batch.quarantinedQuantity != null

  return (
    <Drawer
      open={open}
      layout="panel"
      side="right"
      title={`Batch ${batch.batchNumber}`}
      description={medicine ? `${medicine.name} · ${medicine.brand}` : 'Batch details'}
      onClose={onClose}
    >
      <dl className="space-y-3 text-sm">
        {medicine ? (
          <div className="rounded-lg bg-canvas px-3 py-2">
            <p className="font-medium text-ink">{medicine.name}</p>
            <p className="text-muted">
              {medicine.brand} · {medicine.strength} · {medicine.dosageForm}
            </p>
          </div>
        ) : null}
        <div>
          <dt className="text-muted">Batch status</dt>
          <dd className="mt-1 flex flex-wrap gap-2">
            <BatchStatusBadge status={batch.presentationStatus ?? batch.resolvedStatus} />
            {batch.expiryStatus ? <ExpiryStatusBadge status={batch.expiryStatus} /> : null}
          </dd>
        </div>
        {batch.manufacturer ? (
          <div>
            <dt className="text-muted">Manufacturer</dt>
            <dd className="font-medium text-ink">{batch.manufacturer}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-muted">Manufacturing date</dt>
          <dd className="font-medium text-ink">
            {batch.manufacturingDate ? formatDate(batch.manufacturingDate) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Expiry date</dt>
          <dd className="font-medium text-ink">{formatDate(batch.expiryDate)}</dd>
        </div>
        <div>
          <dt className="text-muted">Received date</dt>
          <dd className="font-medium text-ink">{batch.receivedDate ? formatDate(batch.receivedDate) : '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Quantity breakdown</dt>
          <dd className="font-medium text-ink">
            Physical {formatNumber(batch.physicalQuantity)} · Reserved {formatNumber(batch.reservedQuantity)}
            {showQuarantine ? ` · Quarantined ${formatNumber(batch.quarantinedQuantity)}` : ''} · Available{' '}
            {formatNumber(batch.availableQuantity)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Purchase / MRP / Selling</dt>
          <dd className="font-medium text-ink">
            {formatCurrency(batch.purchasePrice)} / {formatCurrency(batch.mrp ?? batch.sellingPrice)} /{' '}
            {formatCurrency(batch.sellingPrice)}
          </dd>
        </div>
        {batch.supplierName || batch.purchaseInvoiceNumber ? (
          <div>
            <dt className="text-muted">Supplier / invoice</dt>
            <dd className="text-ink">
              {[batch.supplierName, batch.purchaseInvoiceNumber].filter(Boolean).join(' · ') || '—'}
            </dd>
          </div>
        ) : null}
        {batch.lastAdjustment ? (
          <div className="rounded-lg bg-canvas px-3 py-2">
            <p className="font-medium text-ink">Last adjustment (mock)</p>
            <p className="text-muted">
              {batch.lastAdjustment.type === 'add' ? 'Added' : 'Removed'} {batch.lastAdjustment.quantity} ·{' '}
              {batch.lastAdjustment.reason}
            </p>
            <p className="text-xs text-muted">{formatDateTime(batch.lastAdjustment.at)}</p>
          </div>
        ) : null}
        <p className="text-xs text-muted">
          Stock movement history will appear when the ledger module is implemented. Quantities cannot be edited on the
          batch form.
        </p>
      </dl>
      {canManage ? (
        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
          {medicine ? (
            <Button size="sm" variant="outline" to={routePaths.pharmacy.editBatch(medicine.id, batch.id)}>
              Edit metadata
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="primary"
            disabled={batch.presentationStatus === 'EXPIRED'}
            onClick={() => {
              onAdjust?.(batch)
              onClose()
            }}
          >
            Adjust stock
          </Button>
        </div>
      ) : null}
    </Drawer>
  )
}
