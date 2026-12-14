import { ArrowLeft, Ban, Pencil, Power, PowerOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Navigate, useMatches, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDate, formatDateTime } from '../../../utils/format'
import { MapPlaceholder } from '../../pharmacy/components/settings/MapPlaceholder'
import { ApplicationDocStatusBadge } from '../components/applications/ApplicationDocStatusBadge'
import { DeactivateAccountModal } from '../components/approved/DeactivateAccountModal'
import { OperatingHoursDisplay } from '../components/approved/OperatingHoursDisplay'
import { PharmacyActivityTimeline } from '../components/approved/PharmacyActivityTimeline'
import {
  AccountStatusBadge,
  OperatingStatusBadge,
  OwnerSetupBadge,
  VerificationStatusBadge,
} from '../components/approved/PharmacyStatusBadges'
import { SuspendPharmacyModal } from '../components/approved/SuspendPharmacyModal'
import { useApprovedPharmacies } from '../context/ApprovedPharmaciesProvider'
import { getOperatingStatusNow, resolveOperationalSummary } from '../utils/approvedPharmacyQueries'
import { canActivateAccount, canDeactivateAccount, canSuspendPharmacy } from '../utils/approvedPharmacyWorkflow'

function DetailField({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

export function ApprovedPharmacyDetail() {
  const { pharmacyId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Pharmacy details'

  const { getPharmacyById, activateAccount, deactivateAccount, suspendPharmacy } = useApprovedPharmacies()
  const pharmacy = getPharmacyById(pharmacyId)

  const [activateOpen, setActivateOpen] = useState(false)
  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const [suspendOpen, setSuspendOpen] = useState(false)

  const operatingNow = useMemo(
    () => (pharmacy ? getOperatingStatusNow(pharmacy.operatingHours) : null),
    [pharmacy],
  )

  const operational = useMemo(() => (pharmacy ? resolveOperationalSummary(pharmacy) : null), [pharmacy])

  const activateCheck = pharmacy ? canActivateAccount(pharmacy) : { ok: false }
  const canDeactivate = pharmacy ? canDeactivateAccount(pharmacy) : false
  const canSuspend = pharmacy ? canSuspendPharmacy(pharmacy) : false

  if (!pharmacy) {
    return <Navigate to={routePaths.admin.pharmacies} replace />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={pharmacy.pharmacy.name}
        description={title}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.pharmacies}>
              Back to directory
            </Button>
            {isSuperAdmin ? (
              <Button leftIcon={<Pencil className="h-4 w-4" />} to={routePaths.admin.pharmacyEdit(pharmacy.id)}>
                Edit pharmacy
              </Button>
            ) : null}
          </div>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <VerificationStatusBadge status={pharmacy.verificationStatus} />
          <AccountStatusBadge status={pharmacy.accountStatus} />
          <OwnerSetupBadge status={pharmacy.ownerSetupStatus} />
          <OperatingStatusBadge operatingResult={operatingNow} />
        </div>
        <p className="text-sm text-muted">Approved {formatDateTime(pharmacy.approvedAt)} by {pharmacy.approvedBy}</p>
      </Card>

      {pharmacy.suspension ? (
        <Card title="Suspension">
          <p className="text-sm text-ink">{pharmacy.suspension.reason}</p>
          <p className="mt-2 text-xs text-muted">
            Suspended by {pharmacy.suspension.by} on {formatDateTime(pharmacy.suspension.at)}
          </p>
          <p className="mt-2 text-xs text-muted">
            Manage suspended pharmacies in Phase 6.3 ({routePaths.admin.suspended}).
          </p>
        </Card>
      ) : null}

      {isSuperAdmin ? (
        <Card title="Account management" description="Account changes do not alter verification status unless credentials require re-verification.">
          <div className="flex flex-wrap gap-2">
            <Button
              leftIcon={<Power className="h-4 w-4" />}
              disabled={!activateCheck.ok}
              title={activateCheck.ok ? undefined : activateCheck.reason}
              onClick={() => setActivateOpen(true)}
            >
              Activate account
            </Button>
            <Button
              variant="outline"
              leftIcon={<PowerOff className="h-4 w-4" />}
              disabled={!canDeactivate}
              onClick={() => setDeactivateOpen(true)}
            >
              Deactivate account
            </Button>
            <Button
              variant="danger"
              leftIcon={<Ban className="h-4 w-4" />}
              disabled={!canSuspend}
              onClick={() => setSuspendOpen(true)}
            >
              Suspend pharmacy
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Overview">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="Pharmacy name" value={pharmacy.pharmacy.name} />
            <DetailField label="Registration ID" value={pharmacy.registrationId} />
            <DetailField label="Verification status" value={pharmacy.verificationStatus} />
            <DetailField label="Approved date" value={formatDate(pharmacy.approvedAt)} />
            <DetailField label="Account status" value={pharmacy.accountStatus} />
            <DetailField label="Owner setup status" value={pharmacy.ownerSetupStatus} />
            <DetailField
              label="Current operating status"
              value={
                operatingNow?.open === true ? 'Open now' : operatingNow?.open === false ? 'Closed now' : 'See weekly schedule'
              }
            />
          </dl>
        </Card>

        <Card title="Operational summary" description="Read-only counts from existing mock datasets where available.">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="Medicines in inventory" value={operational.medicineCount} />
            <DetailField label="Inventory batches" value={operational.batchCount} />
            <DetailField label="Active reservations" value={operational.activeReservations} />
            <DetailField label="Pending reservations" value={operational.pendingReservations} />
          </dl>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Business information">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="Pharmacy name" value={pharmacy.pharmacy.name} />
            <DetailField label="Registration number" value={pharmacy.pharmacy.registrationNumber} />
            <DetailField label="Pharmacy type" value={pharmacy.pharmacy.type} />
            <DetailField label="Licence number" value={pharmacy.pharmacy.licenceNumber} />
            <DetailField label="Contact number" value={pharmacy.pharmacy.contactNumber} />
            <DetailField label="Email" value={pharmacy.pharmacy.email} />
          </dl>
        </Card>

        <Card title="Owner account">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="Owner name" value={pharmacy.owner.fullName} />
            <DetailField label="Email" value={pharmacy.owner.email} />
            <DetailField label="Mobile" value={pharmacy.owner.mobile} />
            <DetailField label="Account status" value={pharmacy.owner.accountStatus} />
            <DetailField label="Owner setup" value={pharmacy.ownerSetupStatus} />
            <DetailField label="Assigned pharmacy" value={pharmacy.owner.assignedPharmacy} />
          </dl>
          <p className="mt-4 text-xs text-muted">Owner account creation and assignment is handled in Phase 6.4.</p>
        </Card>
      </div>

      <Card title="Address & location">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="Shop / building" value={pharmacy.address.shopNumber} />
          <DetailField label="Street / locality" value={pharmacy.address.street} />
          <DetailField label="Area" value={pharmacy.address.area} />
          <DetailField label="City" value={pharmacy.address.city} />
          <DetailField label="State" value={pharmacy.address.state} />
          <DetailField label="PIN code" value={pharmacy.address.pinCode} />
          <DetailField label="Latitude" value={pharmacy.address.latitude} />
          <DetailField label="Longitude" value={pharmacy.address.longitude} />
        </dl>
        <div className="mt-4">
          <MapPlaceholder latitude={pharmacy.address.latitude} longitude={pharmacy.address.longitude} />
        </div>
      </Card>

      <Card title="Operating hours" description="Open/closed now is based on your browser local time and the saved weekly schedule.">
        <OperatingHoursDisplay operatingHours={pharmacy.operatingHours} />
      </Card>

      <Card title="Documents & verification" description="Verification records sourced from Phase 6.1 approval data where linked." padded={false}>
        <div className="divide-y divide-line">
          {pharmacy.documents.map((doc) => (
            <div key={doc.id} className="space-y-2 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-ink">{doc.name}</p>
                <ApplicationDocStatusBadge status={doc.status} />
              </div>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <DetailField label="Type" value={doc.type} />
                <DetailField label="Document number" value={doc.documentNumber} />
                <DetailField label="Verified" value={doc.verifiedAt ? formatDate(doc.verifiedAt) : '—'} />
                <DetailField label="Reviewing Super Admin" value={doc.reviewedBy ?? '—'} />
                {doc.reviewNote ? <DetailField label="Review notes" value={doc.reviewNote} /> : null}
              </dl>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Activity history">
        <PharmacyActivityTimeline history={pharmacy.activityHistory} />
      </Card>

      {isSuperAdmin ? (
        <>
          <ConfirmDialog
            open={activateOpen}
            title="Activate platform account"
            description={`Restore platform access for ${pharmacy.pharmacy.name}. Verification status remains unchanged.`}
            confirmLabel="Activate account"
            onClose={() => setActivateOpen(false)}
            onConfirm={() => {
              activateAccount(pharmacy.id, adminName)
              setActivateOpen(false)
            }}
          />
          <DeactivateAccountModal
            open={deactivateOpen}
            pharmacy={pharmacy}
            onClose={() => setDeactivateOpen(false)}
            onSubmit={(reason) => deactivateAccount(pharmacy.id, reason, adminName)}
          />
          <SuspendPharmacyModal
            open={suspendOpen}
            pharmacy={pharmacy}
            onClose={() => setSuspendOpen(false)}
            onSubmit={(reason) => suspendPharmacy(pharmacy.id, reason, adminName)}
          />
        </>
      ) : null}
    </div>
  )
}
