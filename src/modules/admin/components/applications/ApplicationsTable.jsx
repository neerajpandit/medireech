import { Eye, FileSearch } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { formatDate } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { getDocumentCompletion } from '../../utils/applicationQueries'
import { ApplicationStatusBadge } from './ApplicationStatusBadge'

export function ApplicationsTable({ rows, hasFilters, onReview }) {
  const columns = [
    {
      key: 'name',
      header: 'Pharmacy name',
      render: (row) => <span className="font-medium">{row.pharmacy.name}</span>,
    },
    { key: 'registrationId', header: 'Registration ID', render: (row) => row.registrationId },
    { key: 'owner', header: 'Owner name', render: (row) => row.owner.fullName },
    {
      key: 'location',
      header: 'Location',
      render: (row) => `${row.address.city}, ${row.address.state}`,
    },
    {
      key: 'submittedAt',
      header: 'Submitted date',
      render: (row) => formatDate(row.submittedAt),
    },
    {
      key: 'documents',
      header: 'Documents',
      render: (row) => {
        const { uploaded, total } = getDocumentCompletion(row)
        return (
          <span className="text-muted">
            {uploaded}/{total} mandatory
          </span>
        )
      },
    },
    {
      key: 'status',
      header: 'Application status',
      render: (row) => <ApplicationStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'whitespace-nowrap',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<Eye className="h-4 w-4" />}
            to={routePaths.admin.pharmacyApplicationDetail(row.id)}
          >
            View application
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<FileSearch className="h-4 w-4" />}
            onClick={() => onReview(row)}
          >
            Review application
          </Button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyTitle={hasFilters ? 'No matching applications' : 'No applications yet'}
      emptyDescription={
        hasFilters
          ? 'Try adjusting search or filters.'
          : 'Pharmacy registration applications will appear here.'
      }
    />
  )
}
