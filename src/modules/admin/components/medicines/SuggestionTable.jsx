import { Eye } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { routePaths } from '../../../../routes/routePaths'
import { formatDate } from '../../../../utils/format'
import { SuggestionStatusBadge } from './SuggestionStatusBadge'

export function SuggestionTable({ rows, hasFilters, reviewPath = routePaths.admin.medicineSuggestionDetail }) {
  const columns = [
    { key: 'id', header: 'Suggestion ID' },
    {
      key: 'medicineName',
      header: 'Medicine',
      render: (row) => (
        <div>
          <p className="font-medium">{row.medicineName}</p>
          <p className="text-xs text-muted">{row.brandName}</p>
        </div>
      ),
    },
    { key: 'genericName', header: 'Generic name' },
    { key: 'pharmacyName', header: 'Pharmacy' },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (row) => formatDate(row.submittedAt),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <SuggestionStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />} to={reviewPath(row.id)}>
          Review
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyTitle={hasFilters ? 'No matching suggestions' : 'No suggestions yet'}
      emptyDescription="Pharmacy owners can submit medicines missing from the catalogue."
    />
  )
}

export function SuggestionMobileList({ rows, hasFilters, reviewPath = routePaths.admin.medicineSuggestionDetail }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={hasFilters ? 'No matching suggestions' : 'No suggestions yet'}
        description="Pharmacy owners can submit medicines missing from the catalogue."
      />
    )
  }

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.id} className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">{row.medicineName}</p>
              <p className="text-xs text-muted">{row.id}</p>
            </div>
            <SuggestionStatusBadge status={row.status} />
          </div>
          <p className="mt-2 text-sm text-muted">{row.pharmacyName}</p>
          <Button className="mt-3" size="sm" variant="outline" to={reviewPath(row.id)}>
            Review
          </Button>
        </li>
      ))}
    </ul>
  )
}
