import { useEffect } from 'react'
import { Link, useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { Badge } from '../../../components/ui/Badge'
import { DOCUMENT_STATUS, PHARMACY_VERIFICATION_STATUS } from '../../../constants/pharmacySettings'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDate, formatDateTime } from '../../../utils/format'
import { AddressSection } from '../components/settings/AddressSection'
import { OperatingHoursSection } from '../components/settings/OperatingHoursSection'
import { ProfileSection } from '../components/settings/ProfileSection'
import { StatusBadgeFromMap } from '../components/settings/StatusBadgeFromMap'
import { useSettings } from '../context/SettingsProvider'
import { deriveOperatingStatus, formatOperatingDaysSummary } from '../utils/operatingStatus'

function ReadOnlyField({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

export function PharmacyProfilePage() {
  const user = useAuth()
  const isOwner = user?.role === ROLES.PHARMACY_OWNER
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const { loadState, settings, ensureLoaded, saveProfile, saveAddress, saveOperatingHours } = useSettings()

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Profile'} description={route?.handle?.description} />
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    )
  }

  if (loadState.status === 'error' || !settings) {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Profile'} description={route?.handle?.description} />
        <ErrorState title="Could not load profile" description={loadState.error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  const operating = deriveOperatingStatus(settings.operatingHours)
  const licenceVerified = settings.licence.licenceDocument.status === 'VERIFIED'

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Pharmacy profile'}
        description="Business identity, location, licence and operating information."
        actions={
          isOwner ? (
            <Button variant="outline" to={routePaths.pharmacy.settings}>
              Advanced settings
            </Button>
          ) : null
        }
      />

      {!isOwner ? (
        <Card title="View-only access" description="Only the pharmacy owner can edit profile fields.">
          <p className="text-sm text-muted">Contact your owner to update licence documents or staff settings.</p>
        </Card>
      ) : null}

      {isOwner ? (
        <ProfileSection profile={settings.profile} verification={settings.verification} onSave={saveProfile} />
      ) : (
        <Card title="Business information">
          <dl className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Pharmacy name" value={settings.profile.pharmacyName} />
            <ReadOnlyField label="Registration number" value={settings.profile.registrationNumber} />
            <ReadOnlyField label="Pharmacy type" value={settings.profile.pharmacyType} />
            <ReadOnlyField label="Contact person" value={settings.profile.contactPerson} />
            <ReadOnlyField label="Mobile" value={settings.profile.mobile} />
            <ReadOnlyField label="Email" value={settings.profile.email} />
          </dl>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-sm text-muted">Verification</span>
            <StatusBadgeFromMap statusMap={PHARMACY_VERIFICATION_STATUS} status={settings.verification.status} />
          </div>
        </Card>
      )}

      {isOwner ? (
        <AddressSection address={settings.address} onSave={saveAddress} />
      ) : (
        <Card title="Address and location">
          <dl className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Address"
              value={[settings.address.shopNumber, settings.address.street, settings.address.area].filter(Boolean).join(', ')}
            />
            <ReadOnlyField label="PIN code" value={settings.address.pinCode} />
            <ReadOnlyField label="City" value={settings.address.city} />
            <ReadOnlyField label="District" value={settings.address.district} />
            <ReadOnlyField label="State" value={settings.address.state} />
            <ReadOnlyField
              label="Coordinates"
              value={
                settings.address.latitude && settings.address.longitude
                  ? `${settings.address.latitude}, ${settings.address.longitude}`
                  : '—'
              }
            />
          </dl>
        </Card>
      )}

      <Card title="Pharmacy licence" description="Verified licence fields are read-only on this page.">
        <dl className="grid gap-4 sm:grid-cols-2">
          <ReadOnlyField label="Licence number" value={settings.licence.licenceNumber} />
          <ReadOnlyField label="Licence type" value={settings.licence.licenceType} />
          <ReadOnlyField
            label="Valid until"
            value={settings.licence.expiryDate ? formatDate(settings.licence.expiryDate) : '—'}
          />
          <div>
            <dt className="text-sm text-muted">Verification status</dt>
            <dd className="mt-1">
              <StatusBadgeFromMap statusMap={DOCUMENT_STATUS} status={settings.licence.licenceDocument.status} />
            </dd>
          </div>
        </dl>
        {licenceVerified ? (
          <p className="mt-3 text-sm text-muted">
            Verified licence metadata cannot be edited here. Upload replacements from{' '}
            <Link className="font-medium text-primary hover:underline" to={routePaths.pharmacy.settings}>
              Settings → Licence
            </Link>
            .
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted">
            Submit licence documents from{' '}
            <Link className="font-medium text-primary hover:underline" to={routePaths.pharmacy.settings}>
              Settings
            </Link>
            .
          </p>
        )}
      </Card>

      <Card title="Operating information">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Badge tone={operating.tone === 'success' ? 'success' : 'neutral'}>{operating.label}</Badge>
          <span className="text-sm text-muted">{operating.detail}</span>
        </div>
        <p className="text-sm text-muted">
          Operating days: {formatOperatingDaysSummary(settings.operatingHours) || '—'}
        </p>
        <p className="mt-1 text-xs text-muted">
          Last verification update {settings.verification.updatedAt ? formatDateTime(settings.verification.updatedAt) : '—'}
        </p>
        {isOwner ? (
          <div className="mt-6">
            <OperatingHoursSection operatingHours={settings.operatingHours} onSave={saveOperatingHours} />
          </div>
        ) : null}
      </Card>
    </div>
  )
}
