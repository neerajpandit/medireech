import { useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { ConfirmDialog } from '../../../../components/ui/ConfirmDialog'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { STAFF_MEMBER_ROLES, STAFF_MEMBER_STATUS } from '../../../../constants/pharmacySettings'
import { formatDate } from '../../../../utils/format'
import { EditStaffModal } from './EditStaffModal'
import { InviteStaffModal } from './InviteStaffModal'
<<<<<<< HEAD
=======
import { StaffMobileList } from './StaffMobileList'
>>>>>>> origin/feature/frontend-integration
import { StatusBadgeFromMap } from './StatusBadgeFromMap'

export function StaffSection({ staff, ownerAccountId, currentUserId, onInvite, onEdit, onDeactivate }) {
  const [inviteOpen, setInviteOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deactivateTarget, setDeactivateTarget] = useState(null)

  const columns = [
    { key: 'name', header: 'Name', render: (row) => <span className="font-medium">{row.name}</span> },
    { key: 'email', header: 'Email', render: (row) => row.email },
    { key: 'mobile', header: 'Mobile', render: (row) => row.mobile },
    {
      key: 'role',
      header: 'Role',
      render: (row) => STAFF_MEMBER_ROLES[row.role]?.label ?? row.role,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadgeFromMap statusMap={STAFF_MEMBER_STATUS} status={row.status} />,
    },
    {
      key: 'joinedAt',
      header: 'Joined date',
      render: (row) => formatDate(row.joinedAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" disabled={row.status === 'INACTIVE'} onClick={() => setEditTarget(row)}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={row.status === 'INACTIVE'}
            onClick={() => setDeactivateTarget(row)}
          >
            Deactivate
          </Button>
        </div>
      ),
    },
  ]

  return (
    <Card
      title="Staff management"
      description="Hybrid model: Super Admin assigned the owner. You manage pharmacists and staff for this pharmacy only."
      action={
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          Invite staff
        </Button>
      }
    >
      <p className="mb-4 text-sm text-muted">
        You can invite PHARMACIST or STAFF roles only. You cannot create another owner or deactivate your own account (
        {ownerAccountId === currentUserId ? 'signed in as owner' : 'owner protected'}).
      </p>
      {staff.length === 0 ? (
        <EmptyState title="No staff yet" description="Invite pharmacists or general staff for this pharmacy." />
      ) : (
<<<<<<< HEAD
        <DataTable columns={columns} rows={staff} getRowKey={(row) => row.id} />
=======
        <>
          <div className="hidden lg:block">
            <DataTable columns={columns} rows={staff} getRowKey={(row) => row.id} />
          </div>
          <StaffMobileList
            staff={staff}
            onEdit={(row) => setEditTarget(row)}
            onDeactivate={(row) => setDeactivateTarget(row)}
          />
        </>
>>>>>>> origin/feature/frontend-integration
      )}

      <InviteStaffModal open={inviteOpen} onClose={() => setInviteOpen(false)} onSubmit={onInvite} />
      <EditStaffModal
        key={editTarget?.id ?? 'closed'}
        open={Boolean(editTarget)}
        member={editTarget}
        onClose={() => setEditTarget(null)}
        onSubmit={(values) => editTarget && onEdit(editTarget.id, values)}
      />
      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Deactivate staff member?"
        description={
          deactivateTarget
            ? `${deactivateTarget.name} will be marked inactive (mock). Records are not deleted.`
            : undefined
        }
        confirmLabel="Deactivate"
        tone="danger"
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() => {
          if (deactivateTarget) onDeactivate(deactivateTarget.id)
          setDeactivateTarget(null)
        }}
      />
    </Card>
  )
}
