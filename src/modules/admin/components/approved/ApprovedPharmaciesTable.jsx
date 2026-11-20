import { Eye, MoreHorizontal, Pencil } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { DataTable } from '../../../../components/ui/DataTable'
import { formatDate } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { getOperatingStatusNow } from '../../utils/approvedPharmacyQueries'
import { AccountStatusBadge, OperatingStatusBadge } from './PharmacyStatusBadges'

export function ApprovedPharmaciesTable({ rows, hasFilters, isSuperAdmin, onMoreActions }) {
  const columns = [
    {
      key: 'name',
      header: 'Pharmacy name',
      render: (row) => <span className="font-medium">{row.pharmacy.name}</span>,
    },
    { key: 'registrationId', header: 'Registration ID' },
    { key: 'owner', header: 'Owner name', render: (row) => row.owner.fullName },
    {
      key: 'contact',
      header: 'Contact',
      render: (row) => (
        <div className="text-sm">
          <p>{row.pharmacy.contactNumber}</p>
          <p className="text-muted">{row.pharmacy.email}</p>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => `${row.address.city}, ${row.address.state}`,
    },
    {
      key: 'approvedAt',
      header: 'Approved date',
      render: (row) => formatDate(row.approvedAt),
    },
    {
      key: 'operating',
      header: 'Operating status',
      render: (row) => <OperatingStatusBadge operatingResult={getOperatingStatusNow(row.operatingHours)} />,
    },
    {
      key: 'account',
      header: 'Account status',
      render: (row) => <AccountStatusBadge status={row.accountStatus} />,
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
            to={routePaths.admin.pharmacyDetail(row.id)}
          >
            View details
          </Button>
          {isSuperAdmin ? (
            <>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Pencil className="h-4 w-4" />}
                to={routePaths.admin.pharmacyEdit(row.id)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<MoreHorizontal className="h-4 w-4" />}
                onClick={() => onMoreActions(row)}
              >
                More actions
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyTitle={hasFilters ? 'No matching pharmacies' : 'No approved pharmacies'}
      emptyDescription={
        hasFilters ? 'Try adjusting search or filters.' : 'Approved pharmacies will appear here after verification.'
      }
    />
  )
}
