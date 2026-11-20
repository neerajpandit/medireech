import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { STOCK_STATUS } from '../../../constants/inventoryStatus'
import { formatDate } from '../../../utils/format'

const SEVERITY_LABELS = {
  low: { label: 'Low stock', tone: 'pending' },
  pending: { label: 'Expiring soon', tone: 'pending' },
  critical: { label: 'Critical', tone: 'error' },
}

function alertLabel(alert) {
  if (alert.kind === 'out_of_stock') return 'Out of stock'
  if (alert.kind === 'expired') return 'Expired batch'
  if (alert.kind === 'expiring_soon') return 'Expiring soon'
  return STOCK_STATUS.LOW_STOCK.label
}

export function InventoryAlerts({ alerts }) {
  return (
    <Card title="Inventory alerts" description="Low stock, expiry, and availability from live inventory rules.">
      {alerts.length === 0 ? (
        <p className="text-sm text-muted">No inventory alerts right now.</p>
      ) : (
        <ul className="space-y-3">
          {alerts.map((alert) => {
            const severity = SEVERITY_LABELS[alert.severity] ?? SEVERITY_LABELS.low
            return (
              <li key={alert.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{alert.medicine}</p>
                  <p className="text-xs text-muted">
                    {alert.batchNumber ? `Batch ${alert.batchNumber} · ` : ''}
                    Available {alert.availableQuantity ?? 0}
                    {alert.expiryDate ? ` · Exp ${formatDate(alert.expiryDate)}` : ''}
                  </p>
                </div>
                <Badge tone={severity.tone}>{alertLabel(alert)}</Badge>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
