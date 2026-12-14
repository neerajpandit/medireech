import { Eye, MoreHorizontal, Pencil } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatDate } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { getOperatingStatusNow } from '../../utils/approvedPharmacyQueries'
import { AccountStatusBadge, OperatingStatusBadge } from './PharmacyStatusBadges'

export function ApprovedPharmaciesMobileList({ rows, hasFilters, isSuperAdmin, onMoreActions }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={hasFilters ? 'No matching pharmacies' : 'No approved pharmacies'}
        description={
          hasFilters ? 'Try adjusting search or filters.' : 'Approved pharmacies will appear here after verification.'
        }
      />
    )
  }

  return (
    <div className="space-y-3 lg:hidden">
      {rows.map((row) => (
        <Card key={row.id} className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-ink">{row.pharmacy.name}</p>
              <p className="text-xs text-muted">{row.registrationId}</p>
            </div>
            <AccountStatusBadge status={row.accountStatus} />
          </div>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-muted">Owner</dt>
              <dd>{row.owner.fullName}</dd>
            </div>
            <div>
              <dt className="text-muted">Approved</dt>
              <dd>{formatDate(row.approvedAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Location</dt>
              <dd>
                {row.address.city}, {row.address.state}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Operating</dt>
              <dd>
                <OperatingStatusBadge operatingResult={getOperatingStatusNow(row.operatingHours)} />
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" leftIcon={<Eye className="h-4 w-4" />} to={routePaths.admin.pharmacyDetail(row.id)}>
              View
            </Button>
            {isSuperAdmin ? (
              <>
                <Button size="sm" variant="outline" leftIcon={<Pencil className="h-4 w-4" />} to={routePaths.admin.pharmacyEdit(row.id)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" leftIcon={<MoreHorizontal className="h-4 w-4" />} onClick={() => onMoreActions(row)}>
                  More
                </Button>
              </>
            ) : null}
          </div>
        </Card>
      ))}
    </div>
  )
}
