import { AlertTriangle, CalendarClock, PackageX } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatDate } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'

const icons = {
  low_stock: AlertTriangle,
  expiring_soon: CalendarClock,
  expired: PackageX,
}

export function InventoryAlertList({ title, description, alerts, emptyTitle }) {
  const Icon = icons[alerts[0]?.kind] ?? AlertTriangle

  return (
    <Card title={title} description={description}>
      {alerts.length === 0 ? (
        <EmptyState icon={Icon} title={emptyTitle} description="No alerts in this category right now." />
      ) : (
        <ul className="space-y-3">
          {alerts.map((alert) => (
            <li
              key={`${alert.kind}-${alert.medicineId}-${alert.batchNumber ?? 'medicine'}`}
              className="flex flex-col gap-3 rounded-lg border border-line bg-canvas px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-medium text-ink">{alert.medicineName}</p>
                <p className="text-sm text-muted">
                  {alert.batchNumber ? `Batch ${alert.batchNumber} · ` : null}
                  Qty {alert.quantity}
                  {alert.expiryDate ? ` · Exp ${formatDate(alert.expiryDate)}` : null}
                  {alert.daysLeft !== undefined ? ` · ${alert.daysLeft} days left` : null}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                to={routePaths.pharmacy.medicineDetails(alert.medicineId)}
              >
                View details
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
