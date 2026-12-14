import { Drawer } from '../../../../components/ui/Drawer'
import { formatDateTime, formatNumber } from '../../../../utils/format'
import { MovementDirectionBadge, MovementTypeBadge } from './MovementTypeBadge'

export function MovementDetailDrawer({ open, movement, onClose }) {
  if (!movement) return null

  return (
    <Drawer
      open={open}
      layout="panel"
      side="right"
      title={movement.movementLabel ?? movement.movementType}
      description={`${movement.medicineName} · Batch ${movement.batchNumber}`}
      onClose={onClose}
    >
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-muted">Date & time</dt>
          <dd className="font-medium text-ink">{formatDateTime(movement.movementDate)}</dd>
        </div>
        <div className="flex flex-wrap gap-2">
          <MovementTypeBadge movementType={movement.movementType} />
          <MovementDirectionBadge direction={movement.direction} />
        </div>
        <div>
          <dt className="text-muted">Quantity</dt>
          <dd className="font-medium tabular-nums text-ink">
            {movement.direction === 'OUT' ? '−' : '+'}
            {formatNumber(movement.quantity)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Before → After (physical)</dt>
          <dd className="font-medium tabular-nums text-ink">
            {formatNumber(movement.quantityBefore)} → {formatNumber(movement.quantityAfter)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Reason</dt>
          <dd className="text-ink">{movement.reason}</dd>
        </div>
        {movement.notes ? (
          <div>
            <dt className="text-muted">Notes</dt>
            <dd className="text-ink">{movement.notes}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-muted">Reference</dt>
          <dd className="text-ink">{movement.referenceLabel ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Performed by</dt>
          <dd className="text-ink">
            {movement.performedBy}
            {movement.performedByRole ? ` (${movement.performedByRole})` : ''}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Recorded at</dt>
          <dd className="text-ink">{formatDateTime(movement.createdAt)}</dd>
        </div>
        <p className="text-xs text-muted">
          Ledger entries are append-only in this mock. Production backend must enforce the same with transactional
          batch updates.
        </p>
      </dl>
    </Drawer>
  )
}
