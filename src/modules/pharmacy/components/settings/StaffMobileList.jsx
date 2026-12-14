import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { STAFF_MEMBER_ROLES, STAFF_MEMBER_STATUS } from '../../../../constants/pharmacySettings'
import { formatDate } from '../../../../utils/format'
import { StatusBadgeFromMap } from './StatusBadgeFromMap'

export function StaffMobileList({ staff, onEdit, onDeactivate }) {
  if (!staff.length) {
    return (
      <div className="lg:hidden">
        <EmptyState title="No staff yet" description="Invite pharmacists or general staff for this pharmacy." />
      </div>
    )
  }

  return (
    <ul className="space-y-3 lg:hidden">
      {staff.map((row) => (
        <li key={row.id}>
          <Card padded className="shadow-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">{row.name}</p>
                <p className="text-sm text-muted">{row.email}</p>
                {row.mobile ? <p className="text-xs text-muted">{row.mobile}</p> : null}
              </div>
              <StatusBadgeFromMap statusMap={STAFF_MEMBER_STATUS} status={row.status} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted">Role</dt>
                <dd className="font-medium text-ink">{STAFF_MEMBER_ROLES[row.role]?.label ?? row.role}</dd>
              </div>
              <div>
                <dt className="text-muted">Joined</dt>
                <dd className="text-ink">{formatDate(row.joinedAt)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
              <Button
                size="sm"
                variant="ghost"
                disabled={row.status === 'INACTIVE'}
                onClick={() => onEdit(row)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={row.status === 'INACTIVE'}
                onClick={() => onDeactivate(row)}
              >
                Deactivate
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}