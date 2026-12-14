import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SETTINGS_SECTIONS } from '../../../constants/pharmacySettings'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../../hooks/useAuth'
import { AddressSection } from '../components/settings/AddressSection'
import { LicenceSection } from '../components/settings/LicenceSection'
import { NotificationsSection } from '../components/settings/NotificationsSection'
import { OperatingHoursSection } from '../components/settings/OperatingHoursSection'
import { ProfileSection } from '../components/settings/ProfileSection'
import { SecuritySection } from '../components/settings/SecuritySection'
import { SettingsNav } from '../components/settings/SettingsNav'
import { StaffSection } from '../components/settings/StaffSection'
import { useSettings } from '../context/SettingsProvider'

export function PharmacySettings() {
  const user = useAuth()
  const {
    loadState,
    settings,
    staff,
    ensureLoaded,
    saveProfile,
    saveAddress,
    saveOperatingHours,
    saveLicenceMeta,
    updateLicenceDocument,
    updateAdditionalDocument,
    saveNotificationPreferences,
    inviteStaffMember,
    updateStaffMember,
    deactivateStaffMember,
  } = useSettings()

  const [searchParams] = useSearchParams()
  const sectionFromUrl = searchParams.get('section')
  const allowedSections = SETTINGS_SECTIONS.map((row) => row.id)
  const [activeSection, setActiveSection] = useState(() =>
    sectionFromUrl && allowedSections.includes(sectionFromUrl) ? sectionFromUrl : 'profile',
  )

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  useEffect(() => {
    const section = searchParams.get('section')
    if (section && allowedSections.includes(section) && section !== activeSection) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync deep link from staff page
      setActiveSection(section)
    }
  }, [searchParams, allowedSections, activeSection])

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title="Settings" description="Pharmacy profile, staff, and preferences." />
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    )
  }

  if (loadState.status === 'error' || !settings) {
    return (
      <div className="space-y-6">
        <PageHeader title="Settings" description="Pharmacy profile, staff, and preferences." />
        <ErrorState title="Could not load settings" description={loadState.error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage pharmacy profile, location, documents, staff, and account preferences."
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <SettingsNav activeSection={activeSection} onChange={setActiveSection} />
        <div className="min-w-0 flex-1">
          {activeSection === 'profile' ? (
            <ProfileSection
              key={JSON.stringify(settings.profile)}
              profile={settings.profile}
              verification={settings.verification}
              onSave={saveProfile}
            />
          ) : null}
          {activeSection === 'address' ? (
            <AddressSection key={JSON.stringify(settings.address)} address={settings.address} onSave={saveAddress} />
          ) : null}
          {activeSection === 'hours' ? (
            <OperatingHoursSection operatingHours={settings.operatingHours} onSave={saveOperatingHours} />
          ) : null}
          {activeSection === 'licence' ? (
            <LicenceSection
              licence={settings.licence}
              onSaveMeta={saveLicenceMeta}
              onLicenceFile={updateLicenceDocument}
              onAdditionalFile={updateAdditionalDocument}
            />
          ) : null}
          {activeSection === 'staff' ? (
            <StaffSection
              staff={staff}
              ownerAccountId={settings.ownerAccountId}
              currentUserId={user?.id}
              onInvite={inviteStaffMember}
              onEdit={updateStaffMember}
              onDeactivate={deactivateStaffMember}
            />
          ) : null}
          {activeSection === 'notifications' ? (
            <NotificationsSection
              key={JSON.stringify(settings.notificationPreferences)}
              preferences={settings.notificationPreferences}
              onSave={saveNotificationPreferences}
            />
          ) : null}
          {activeSection === 'security' ? (
            <SecuritySection accountSecurity={settings.accountSecurity} />
          ) : null}
        </div>
      </div>
    </div>
  )
}
