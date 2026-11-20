import { Shield, UserCheck, UserCog, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { DataTable } from '../../../components/ui/DataTable'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { ROLE_LABELS, ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { AdminInvitationHistoryDrawer } from '../components/adminManagement/AdminInvitationHistoryDrawer'
import { AdminInvitationStatusBadge } from '../components/adminManagement/AdminInvitationStatusBadge'
import { useAdminManagement } from '../context/AdminManagementProvider'
import {
  canResendOpsAdminInvitation,
  canRevokeOpsAdminInvitation,
  getActiveInvitationForAdmin,
  getEffectiveInvitationStatusForAdmin,
  getLastInvitationAction,
} from '../utils/adminInvitationQueries'
import { paginateRows } from '../utils/supportTicketQueries'

function calculateAdminKpis(adminUsers) {
  const ops = adminUsers.filter((a) => a.role === ROLES.OPERATIONS_ADMIN)
  return {
    total: adminUsers.length,
    superAdmins: adminUsers.filter((a) => a.role === ROLES.SUPER_ADMIN).length,
    activeOps: ops.filter((a) => a.accountStatus === 'ACTIVE').length,
    invitedOps: ops.filter((a) => a.accountStatus === 'INVITED').length,
    inactiveOps: ops.filter((a) => a.accountStatus === 'INACTIVE').length,
  }
}

function filterAdmins(adminUsers, { search, role, accountStatus }) {
  const q = search.trim().toLowerCase()
  return adminUsers.filter((admin) => {
    if (role && admin.role !== role) return false
    if (accountStatus && admin.accountStatus !== accountStatus) return false
    if (!q) return true
    const haystack = [admin.id, admin.adminId, admin.fullName, admin.email, admin.mobile].join(' ').toLowerCase()
    return haystack.includes(q)
  })
}

export function AdminManagementPage() {
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const actor = useMemo(
    () => ({ id: user?.id ?? user?.email, name: user?.name ?? 'Admin', role: user?.role }),
    [user],
  )
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const {
    loadState,
    adminUsers,
    invitations,
    invitationActionBusy,
    ensureLoaded,
    resendOperationsAdminInvitation,
    revokeOperationsAdminInvitation,
    getInvitationsForAdmin,
  } = useAdminManagement()

  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [accountStatus, setAccountStatus] = useState('')
  const [page, setPage] = useState(1)
  const [historyAdmin, setHistoryAdmin] = useState(null)
  const [revokeTarget, setRevokeTarget] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const kpis = useMemo(() => calculateAdminKpis(adminUsers), [adminUsers])
  const filtered = useMemo(() => filterAdmins(adminUsers, { search, role, accountStatus }), [adminUsers, search, role, accountStatus])
  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, 8)

  if (user?.role !== ROLES.SUPER_ADMIN) {
    return <Navigate to={routePaths.admin.dashboard} replace />
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return <PageLoadingState label="Loading admin accounts…" />
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load admin users" description={loadState.error} onRetry={ensureLoaded} />
  }

  const columns = [
    { key: 'adminId', header: 'Admin ID', render: (row) => <span className="font-medium">{row.adminId}</span> },
    { key: 'fullName', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'mobile',
      header: 'Mobile',
      render: (row) => (row.role === ROLES.OPERATIONS_ADMIN ? row.mobile || '—' : '—'),
    },
    { key: 'role', header: 'Role', render: (row) => ROLE_LABELS[row.role] ?? row.role },
    {
      key: 'accountStatus',
      header: 'Account',
      render: (row) => (
        <Badge tone={row.accountStatus === 'ACTIVE' ? 'success' : row.accountStatus === 'INVITED' ? 'pending' : 'neutral'}>
          {row.accountStatus}
        </Badge>
      ),
    },
    {
      key: 'invitationStatus',
      header: 'Invitation',
      render: (row) => {
        if (row.role !== ROLES.OPERATIONS_ADMIN) return '—'
        const status = getEffectiveInvitationStatusForAdmin(row, invitations)
        return <AdminInvitationStatusBadge status={status} />
      },
    },
    {
      key: 'invitationSent',
      header: 'Invited',
      render: (row) => {
        const inv = getActiveInvitationForAdmin(row, invitations)
        return inv?.sentAt ? formatDateTime(inv.sentAt) : '—'
      },
    },
    {
      key: 'invitationExpires',
      header: 'Expires',
      render: (row) => {
        const inv = getActiveInvitationForAdmin(row, invitations)
        return inv?.expiresAt ? formatDateTime(inv.expiresAt) : '—'
      },
    },
    {
      key: 'invitationAccepted',
      header: 'Accepted',
      render: (row) => {
        const inv = getActiveInvitationForAdmin(row, invitations)
        return inv?.acceptedAt ? formatDateTime(inv.acceptedAt) : '—'
      },
    },
    {
      key: 'lastInvitationAction',
      header: 'Last action',
      render: (row) => {
        const last = getLastInvitationAction(row, invitations)
        if (!last) return '—'
        return `${last.action} · ${formatDateTime(last.at)}`
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const busy = invitationActionBusy === row.id
        const canResend = isSuperAdmin && canResendOpsAdminInvitation(row, invitations)
        const canRevoke = isSuperAdmin && canRevokeOpsAdminInvitation(row, invitations)
        const showHistory = row.role === ROLES.OPERATIONS_ADMIN

        return (
          <div className="flex flex-wrap gap-1">
            <Button size="sm" variant="outline" to={routePaths.admin.adminManagementDetail(row.id)}>
              View
            </Button>
            {showHistory ? (
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setHistoryAdmin(row)}>
                History
              </Button>
            ) : null}
            {canResend ? (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => resendOperationsAdminInvitation(row.id, actor)}
              >
                {busy ? 'Sending…' : 'Resend'}
              </Button>
            ) : null}
            {canRevoke ? (
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setRevokeTarget(row)}>
                Revoke
              </Button>
            ) : null}
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Admin Management'}
        description={route?.handle?.description ?? 'Operations and super admin accounts.'}
        actions={
          isSuperAdmin ? (
            <Button leftIcon={<UserPlus className="h-4 w-4" />} to={routePaths.admin.adminManagementNew}>
              Invite Ops Admin
            </Button>
          ) : null
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total admins" value={kpis.total} icon={Shield} tone="primary" />
        <StatCard label="Super admins" value={kpis.superAdmins} icon={UserCog} tone="info" />
        <StatCard label="Active ops" value={kpis.activeOps} icon={UserCheck} tone="success" />
        <StatCard label="Invited ops" value={kpis.invitedOps} icon={UserPlus} tone="pending" />
        <StatCard label="Inactive ops" value={kpis.inactiveOps} tone="neutral" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 md:grid-cols-3">
          <SearchInput label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, admin ID" />
          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={[
              { value: '', label: 'All roles' },
              { value: ROLES.SUPER_ADMIN, label: ROLE_LABELS[ROLES.SUPER_ADMIN] },
              { value: ROLES.OPERATIONS_ADMIN, label: ROLE_LABELS[ROLES.OPERATIONS_ADMIN] },
            ]}
          />
          <Select
            label="Account status"
            value={accountStatus}
            onChange={(e) => setAccountStatus(e.target.value)}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INVITED', label: 'Invited' },
              { value: 'INACTIVE', label: 'Inactive' },
            ]}
          />
        </div>
      </Card>

      <Card title="Admin directory" padded={false}>
        <DataTable
          columns={columns}
          rows={pageRows}
          getRowKey={(row) => row.id}
          emptyTitle="No admin users"
          emptyDescription="Invite an Operations Admin to extend the team."
        />
        {total > 0 ? <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={8} onPageChange={setPage} /> : null}
      </Card>

      <AdminInvitationHistoryDrawer
        open={Boolean(historyAdmin)}
        admin={historyAdmin}
        invitations={historyAdmin ? getInvitationsForAdmin(historyAdmin.id) : []}
        onClose={() => setHistoryAdmin(null)}
      />

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        title="Revoke Operations Admin invitation?"
        description="This invalidates the current invitation. The invitee cannot use the previous link. This action cannot be undone from the directory."
        confirmLabel="Revoke invitation"
        tone="danger"
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (revokeTarget) revokeOperationsAdminInvitation(revokeTarget.id, actor)
          setRevokeTarget(null)
        }}
      />
    </div>
  )
}
