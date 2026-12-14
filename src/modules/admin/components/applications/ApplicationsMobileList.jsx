import { Eye, FileSearch } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatDate } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { getDocumentCompletion } from '../../utils/applicationQueries'
import { ApplicationStatusBadge } from './ApplicationStatusBadge'

export function ApplicationsMobileList({ rows, hasFilters, onReview }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={hasFilters ? 'No matching applications' : 'No applications yet'}
        description={
          hasFilters ? 'Try adjusting search or filters.' : 'Pharmacy registration applications will appear here.'
        }
      />
    )
  }

  return (
    <div className="space-y-3 lg:hidden">
      {rows.map((row) => {
        const docs = getDocumentCompletion(row)
        return (
          <Card key={row.id} className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">{row.pharmacy.name}</p>
                <p className="text-xs text-muted">{row.registrationId}</p>
              </div>
              <ApplicationStatusBadge status={row.status} />
            </div>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted">Owner</dt>
                <dd className="text-ink">{row.owner.fullName}</dd>
              </div>
              <div>
                <dt className="text-muted">Location</dt>
                <dd className="text-ink">
                  {row.address.city}, {row.address.state}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Submitted</dt>
                <dd className="text-ink">{formatDate(row.submittedAt)}</dd>
              </div>
              <div>
                <dt className="text-muted">Documents</dt>
                <dd className="text-ink">
                  {docs.uploaded}/{docs.total} mandatory
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="ghost" leftIcon={<Eye className="h-4 w-4" />} to={routePaths.admin.pharmacyApplicationDetail(row.id)}>
                View
              </Button>
              <Button size="sm" variant="outline" leftIcon={<FileSearch className="h-4 w-4" />} onClick={() => onReview(row)}>
                Review
              </Button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
