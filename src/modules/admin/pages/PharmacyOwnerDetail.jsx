import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { OWNER_SETUP_METHOD, OWNER_SETUP_METHOD_LABELS } from '../../../constants/pharmacyOwners'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { PharmacyActivityTimeline } from '../components/approved/PharmacyActivityTimeline'
import { TemporaryPasswordRevealCard } from '../components/owners/TemporaryPasswordRevealCard'
import {
  OwnerAccountStatusBadge,
  OwnerCredentialStatusBadge,
  OwnerInvitationStatusBadge,
} from '../components/owners/OwnerStatusBadges'
import { usePharmacyOwners } from '../context/PharmacyOwnersProvider'
import { canCreateInvitation } from '../utils/ownerQueries'
import { canDeactivateOwnerAccount, canReactivateOwnerAccount } from '../utils/ownerWorkflow'

const deactivateSchema = z.object({
  reason: z.string().trim().min(5, 'Reason is required'),
})

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function PharmacyOwnerDetail() {
  const { ownerId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const actor = useMemo(
    () => ({ id: user?.id ?? user?.email, name: user?.name ?? 'Admin', role: user?.role }),
    [user],
  )

  const {
    ensureLoaded,
    loadState,
    getOwnerById,
    getPharmacyById,
    getInvitationById,
    getCredentialById,
    getCredentialsForOwner,
    getHistoryForOwner,
    invitations,
    credentials,
    resendInvitation,
    revokeInvitation,
    replaceTempCredential,
    revokeTempCredential,
    deactivateOwnerAccount,
    reactivateOwnerAccount,
    resolveEffectiveInvitationStatus,
    resolveEffectiveCredentialStatus,
  } = usePharmacyOwners()

  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const [reactivateOpen, setReactivateOpen] = useState(false)
  const [revokeInviteOpen, setRevokeInviteOpen] = useState(false)
  const [revokeCredOpen, setRevokeCredOpen] = useState(false)
  const [replaceCredOpen, setReplaceCredOpen] = useState(false)
  const [replacementPassword, setReplacementPassword] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  useEffect(() => () => setReplacementPassword(null), [])

  const owner = getOwnerById(ownerId)
  const pharmacy = owner ? getPharmacyById(owner.pharmacyId) : null
  const invitation = owner?.activeInvitationId ? getInvitationById(owner.activeInvitationId) : null
  const credential = owner?.activeCredentialId ? getCredentialById(owner.activeCredentialId) : null
  const effectiveInvitationStatus = invitation
    ? resolveEffectiveInvitationStatus(invitation)
    : owner?.invitationStatus
  const effectiveCredentialStatus = credential ? resolveEffectiveCredentialStatus(credential) : null
  const credentialHistory = owner ? getCredentialsForOwner(owner.id) : []
  const timeline = owner ? getHistoryForOwner(owner.id) : []
  const createCheck =
    pharmacy && owner ? canCreateInvitation(pharmacy, owner, invitations, credentials) : { ok: false }
  const reactivateCheck = owner && pharmacy ? canReactivateOwnerAccount(owner, pharmacy) : { ok: false }
  const setupMethod = owner?.accountSetupMethod
  const isInvitationSetup = setupMethod === OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION
  const isTempPasswordSetup = setupMethod === OWNER_SETUP_METHOD.TEMPORARY_PASSWORD
  const canManageInvitation =
    isSuperAdmin &&
    isInvitationSetup &&
    owner?.accountStatus !== 'ACTIVE' &&
    invitation &&
    effectiveInvitationStatus === 'PENDING'
  const canManageTempCredential =
    isSuperAdmin &&
    isTempPasswordSetup &&
    owner?.accountStatus !== 'ACTIVE' &&
    effectiveCredentialStatus === 'ACTIVE'

  const deactivateForm = useForm({
    resolver: zodResolver(deactivateSchema),
    defaultValues: { reason: '' },
  })

  if (loadState.status === 'success' && !owner) {
    return <Navigate to={routePaths.admin.pharmacyOwners} replace />
  }

  if (!owner || !pharmacy) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title={owner.fullName}
        description="Primary pharmacy owner account"
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.pharmacyOwners}>
            Back
          </Button>
        }
      />

      {isSuperAdmin ? (
        <Card title="Account actions">
          <div className="flex flex-wrap gap-2">
            {createCheck.ok ? (
              <Button to={`${routePaths.admin.pharmacyOwnersCreate}?pharmacy=${pharmacy.id}`}>
                Create owner account
              </Button>
            ) : null}
            {canManageInvitation ? (
              <>
                <Button variant="outline" onClick={() => resendInvitation(invitation.id, actor)}>
                  Resend invitation
                </Button>
                <Button variant="outline" onClick={() => setRevokeInviteOpen(true)}>
                  Revoke invitation
                </Button>
              </>
            ) : null}
            {canManageTempCredential ? (
              <>
                <Button variant="outline" onClick={() => setReplaceCredOpen(true)}>
                  Generate new temporary password
                </Button>
                <Button variant="outline" onClick={() => setRevokeCredOpen(true)}>
                  Revoke temporary credential
                </Button>
              </>
            ) : null}
            {canDeactivateOwnerAccount(owner, pharmacy) ? (
              <Button variant="danger" onClick={() => setDeactivateOpen(true)}>
                Deactivate account
              </Button>
            ) : null}
            {owner.accountStatus === 'INACTIVE' ? (
              <Button
                disabled={!reactivateCheck.ok}
                title={reactivateCheck.reason}
                onClick={() => setReactivateOpen(true)}
              >
                Reactivate account
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      {replacementPassword ? (
        <TemporaryPasswordRevealCard
          password={replacementPassword}
          ownerLabel={owner.fullName}
          onDone={() => setReplacementPassword(null)}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pharmacy information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Pharmacy name" value={pharmacy.pharmacy.name} />
            <Field label="Registration ID" value={pharmacy.registrationId} />
            <Field label="Verification status" value={pharmacy.verificationStatus} />
            <Field label="Suspension status" value={pharmacy.suspensionStatus} />
            <Field label="Approved date" value={formatDateTime(pharmacy.approvedAt)} />
          </dl>
          <p className="mt-3 text-sm text-muted">
            {pharmacy.address.city}, {pharmacy.address.state} — {pharmacy.address.pinCode}
          </p>
        </Card>

        <Card title="Owner information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Full name" value={owner.fullName} />
            <Field label="Email" value={owner.email} />
            <Field label="Mobile" value={owner.mobile} />
            <Field label="Role" value={owner.role} />
            <Field
              label="Account setup method"
              value={owner.accountSetupMethod ? OWNER_SETUP_METHOD_LABELS[owner.accountSetupMethod] : '—'}
            />
            <div>
              <dt className="text-sm text-muted">Account status</dt>
              <dd className="mt-1">
                <OwnerAccountStatusBadge status={owner.accountStatus} />
              </dd>
            </div>
            <Field label="Created" value={owner.createdAt ? formatDateTime(owner.createdAt) : '—'} />
            <Field label="Activated" value={owner.activatedAt ? formatDateTime(owner.activatedAt) : '—'} />
            <Field label="Must change password on login" value={owner.mustChangePassword ? 'Yes' : 'No'} />
          </dl>
        </Card>
      </div>

      {isInvitationSetup || invitation ? (
        <Card title="Invitation information">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Invitation ID" value={invitation?.id ?? '—'} />
            <div>
              <dt className="text-sm text-muted">Invitation status</dt>
              <dd className="mt-1">
                <OwnerInvitationStatusBadge status={effectiveInvitationStatus ?? 'NOT_SENT'} />
              </dd>
            </div>
            <Field label="Sent date" value={invitation?.sentAt ? formatDateTime(invitation.sentAt) : '—'} />
            <Field label="Expiry date" value={invitation?.expiresAt ? formatDateTime(invitation.expiresAt) : '—'} />
            <Field label="Accepted date" value={invitation?.acceptedAt ? formatDateTime(invitation.acceptedAt) : '—'} />
            <Field label="Created by" value={invitation?.createdBy ?? '—'} />
            <Field
              label="Last resend"
              value={invitation?.lastResentAt ? formatDateTime(invitation.lastResentAt) : '—'}
            />
          </dl>
          <p className="mt-3 text-xs text-muted">Invitation secrets and passwords are never displayed in this mock UI.</p>
        </Card>
      ) : null}

      {isTempPasswordSetup || credential ? (
        <Card title="Temporary credential (metadata only)">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Temporary password issued" value={credential?.issuedAt ? 'Yes' : 'No'} />
            <div>
              <dt className="text-sm text-muted">Credential status</dt>
              <dd className="mt-1">
                <OwnerCredentialStatusBadge status={effectiveCredentialStatus ?? '—'} />
              </dd>
            </div>
            <Field label="Issued at" value={credential?.issuedAt ? formatDateTime(credential.issuedAt) : '—'} />
            <Field label="Expires at" value={credential?.expiresAt ? formatDateTime(credential.expiresAt) : '—'} />
            <Field label="Issued by" value={credential?.issuedBy ?? '—'} />
            <Field label="Must change password" value={owner.mustChangePassword ? 'Yes' : 'No'} />
          </dl>
          <p className="mt-3 text-xs text-muted">
            Plain-text passwords are never stored or shown again after the one-time confirmation screen.
          </p>
          {credentialHistory.length > 1 ? (
            <div className="mt-4">
              <p className="text-sm font-medium text-ink">Credential history</p>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {credentialHistory.map((row) => (
                  <li key={row.id}>
                    {formatDateTime(row.issuedAt)} — {row.status}
                    {row.replacedCredentialId ? ' (replacement)' : ''}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card title="Account information">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Field label="Setup completed" value={owner.setupCompleted ? 'Yes' : 'No'} />
          <Field label="Assigned pharmacy" value={pharmacy.pharmacy.name} />
          <Field label="Last login" value={owner.lastLoginAt ? formatDateTime(owner.lastLoginAt) : '—'} />
          {owner.deactivation ? <Field label="Deactivation reason" value={owner.deactivation.reason} /> : null}
        </dl>
      </Card>

      <Card title="Activity history">
        <PharmacyActivityTimeline
          history={timeline.map((entry) => ({
            id: entry.id,
            at: entry.at,
            summary: entry.summary,
            actor: entry.actor,
          }))}
        />
      </Card>

      {isSuperAdmin ? (
        <>
          <Modal
            open={deactivateOpen}
            title="Deactivate owner account"
            onClose={() => setDeactivateOpen(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDeactivateOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={deactivateForm.handleSubmit((values) => {
                    deactivateOwnerAccount(owner.id, values.reason, actor.name)
                    deactivateForm.reset()
                    setDeactivateOpen(false)
                  })}
                >
                  Deactivate
                </Button>
              </>
            }
          >
            <Input label="Reason" error={deactivateForm.formState.errors.reason?.message} {...deactivateForm.register('reason')} />
          </Modal>

          <ConfirmDialog
            open={reactivateOpen}
            title="Reactivate owner account"
            description="Restore owner access if the pharmacy remains approved and not suspended."
            confirmLabel="Reactivate"
            onClose={() => setReactivateOpen(false)}
            onConfirm={() => {
              reactivateOwnerAccount(owner.id, actor.name)
              setReactivateOpen(false)
            }}
          />

          <ConfirmDialog
            open={revokeInviteOpen}
            title="Revoke invitation"
            description="This invalidates the current password setup invitation. The owner will need a new account setup if eligible."
            confirmLabel="Revoke invitation"
            onClose={() => setRevokeInviteOpen(false)}
            onConfirm={() => {
              revokeInvitation(invitation.id, actor)
              setRevokeInviteOpen(false)
            }}
          />

          <ConfirmDialog
            open={revokeCredOpen}
            title="Revoke temporary credential"
            description="This invalidates the unused temporary password. You cannot view the previous password again."
            confirmLabel="Revoke credential"
            onClose={() => setRevokeCredOpen(false)}
            onConfirm={() => {
              revokeTempCredential(owner.id, actor)
              setRevokeCredOpen(false)
            }}
          />

          <ConfirmDialog
            open={replaceCredOpen}
            title="Generate new temporary password"
            description="This replaces the current temporary credential. The previous password cannot be retrieved."
            confirmLabel="Generate new password"
            onClose={() => setReplaceCredOpen(false)}
            onConfirm={() => {
              const response = replaceTempCredential(owner.id, actor)
              setReplaceCredOpen(false)
              if (response?.ok && response.tempPassword) {
                setReplacementPassword(response.tempPassword)
              }
            }}
          />
        </>
      ) : null}
    </div>
  )
}
