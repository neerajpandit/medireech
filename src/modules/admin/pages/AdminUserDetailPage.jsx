import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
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

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function AdminUserDetailPage() {
  const { adminId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const actor = useMemo(
    () => ({ id: user?.id ?? user?.email, name: user?.name ?? 'Admin', role: user?.role }),
    [user],
  )

  const {
    ensureLoaded,
    loadState,
    getAdminById,
    invitations,
    invitationActionBusy,
    getInvitationsForAdmin,
    resendOperationsAdminInvitation,
    revokeOperationsAdminInvitation,
    setAdminAccountStatus,
  } = useAdminManagement()

  const [statusOpen, setStatusOpen] = useState(false)
  const [revokeOpen, setRevokeOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const admin = getAdminById(adminId)
  const invitation = admin ? getActiveInvitationForAdmin(admin, invitations) : null
  const effectiveInvitationStatus = admin ? getEffectiveInvitationStatusForAdmin(admin, invitations) : 'NOT_SENT'
  const lastAction = admin ? getLastInvitationAction(admin, invitations) : null
  const invitationHistory = admin ? getInvitationsForAdmin(admin.id) : []
  const busy = invitationActionBusy === admin?.id

  if (user?.role !== ROLES.SUPER_ADMIN) {
    return <Navigate to={routePaths.admin.dashboard} replace />
  }

  if (loadState.status === 'success' && !admin) {
    return <Navigate to={routePaths.admin.adminManagement} replace />
  }

  if (!admin) return null

  const canToggleStatus = admin.role === ROLES.OPERATIONS_ADMIN && admin.accountStatus !== 'INVITED'
  const nextStatus = admin.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
  const canResend = isSuperAdmin && canResendOpsAdminInvitation(admin, invitations)
  const canRevoke = isSuperAdmin && canRevokeOpsAdminInvitation(admin, invitations)
  const showInvitationSection = admin.role === ROLES.OPERATIONS_ADMIN

  return (
    <div className="space-y-6">
      <PageHeader
        title={admin.fullName}
        description={admin.adminId}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.adminManagement}>
            Back
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center gap-3">
        <Badge tone="info">{ROLE_LABELS[admin.role]}</Badge>
        <Badge tone={admin.accountStatus === 'ACTIVE' ? 'success' : admin.accountStatus === 'INVITED' ? 'pending' : 'neutral'}>
          {admin.accountStatus}
        </Badge>
        {showInvitationSection ? <AdminInvitationStatusBadge status={effectiveInvitationStatus} /> : null}
      </Card>

      {isSuperAdmin && showInvitationSection ? (
        <Card title="Invitation actions">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setHistoryOpen(true)}>
              View invitation history
            </Button>
            {canResend ? (
              <Button variant="outline" disabled={busy} onClick={() => resendOperationsAdminInvitation(admin.id, actor)}>
                {busy ? 'Sending…' : 'Resend invitation'}
              </Button>
            ) : null}
            {canRevoke ? (
              <Button variant="outline" disabled={busy} onClick={() => setRevokeOpen(true)}>
                Revoke invitation
              </Button>
            ) : null}
          </div>
          {!canResend && !canRevoke ? (
            <p className="mt-3 text-sm text-muted">No invitation actions available for the current status.</p>
          ) : null}
        </Card>
      ) : null}

      <Card title="Profile">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Field label="Internal ID" value={admin.id} />
          <Field label="Admin ID" value={admin.adminId} />
          <Field label="Full name" value={admin.fullName} />
          <Field label="Email" value={admin.email} />
          <Field label="Mobile" value={admin.mobile} />
          <Field label="Created" value={formatDateTime(admin.createdAt)} />
          <Field label="Last login" value={admin.lastLoginAt ? formatDateTime(admin.lastLoginAt) : '—'} />
          <div className="sm:col-span-2">
            <dt className="text-sm text-muted">Notes</dt>
            <dd className="text-sm text-ink">{admin.notes || '—'}</dd>
          </div>
        </dl>
      </Card>

      {showInvitationSection ? (
        <Card title="Invitation details">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Invitation ID" value={invitation?.id ?? '—'} />
            <div>
              <dt className="text-sm text-muted">Invitation status</dt>
              <dd className="mt-1">
                <AdminInvitationStatusBadge status={effectiveInvitationStatus} />
              </dd>
            </div>
            <Field label="Created / sent" value={invitation?.sentAt ? formatDateTime(invitation.sentAt) : '—'} />
            <Field label="Expiry" value={invitation?.expiresAt ? formatDateTime(invitation.expiresAt) : '—'} />
            <Field label="Accepted" value={invitation?.acceptedAt ? formatDateTime(invitation.acceptedAt) : '—'} />
            <Field label="Created by" value={invitation?.createdBy ?? '—'} />
            <Field
              label="Last invitation action"
              value={lastAction ? `${lastAction.action} · ${formatDateTime(lastAction.at)}` : '—'}
            />
            {invitation ? (
              <Field
                label="Stored status"
                value={
                  invitation.status === 'PENDING' && effectiveInvitationStatus === 'EXPIRED'
                    ? 'PENDING (expired by time)'
                    : invitation.status
                }
              />
            ) : null}
          </dl>
          <p className="mt-3 text-xs text-muted">Invitation tokens and passwords are never displayed or stored in the UI.</p>
        </Card>
      ) : null}

      {isSuperAdmin && canToggleStatus ? (
        <Card title="Account actions">
          <Button variant={nextStatus === 'INACTIVE' ? 'danger' : 'primary'} onClick={() => setStatusOpen(true)}>
            {nextStatus === 'INACTIVE' ? 'Deactivate account' : 'Reactivate account'}
          </Button>
          <ConfirmDialog
            open={statusOpen}
            title={nextStatus === 'INACTIVE' ? 'Deactivate Operations Admin?' : 'Reactivate Operations Admin?'}
            description="Mock status change — production requires backend authorization."
            confirmLabel={nextStatus === 'INACTIVE' ? 'Deactivate' : 'Reactivate'}
            tone={nextStatus === 'INACTIVE' ? 'danger' : 'primary'}
            onClose={() => setStatusOpen(false)}
            onConfirm={() => {
              setAdminAccountStatus(admin.id, nextStatus, actor)
              setStatusOpen(false)
            }}
          />
        </Card>
      ) : null}

      <AdminInvitationHistoryDrawer
        open={historyOpen}
        admin={admin}
        invitations={invitationHistory}
        onClose={() => setHistoryOpen(false)}
      />

      <ConfirmDialog
        open={revokeOpen}
        title="Revoke Operations Admin invitation?"
        description="This invalidates the unused invitation. Confirm only if the invite should no longer be used."
        confirmLabel="Revoke invitation"
        tone="danger"
        onClose={() => setRevokeOpen(false)}
        onConfirm={() => {
          revokeOperationsAdminInvitation(admin.id, actor)
          setRevokeOpen(false)
        }}
      />
    </div>
  )
}
