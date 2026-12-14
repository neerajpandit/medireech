import { useEffect } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { StaffSection } from '../components/settings/StaffSection'
import { useSettings } from '../context/SettingsProvider'

export function PharmacyStaffPage() {
  const user = useAuth()
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const {
    loadState,
    settings,
    staff,
    ensureLoaded,
    inviteStaffMember,
    updateStaffMember,
    deactivateStaffMember,
  } = useSettings()

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Staff'} description={route?.handle?.description} />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    )
  }

  if (loadState.status === 'error' || !settings) {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Staff'} description={route?.handle?.description} />
        <ErrorState title="Could not load staff" description={loadState.error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Staff'}
        description="Invite pharmacists and pharmacy staff. Owners cannot create another owner or platform admin accounts."
        actions={
          <Button variant="outline" to={`${routePaths.pharmacy.settings}?section=staff`}>
            Open in Settings
          </Button>
        }
      />
      <StaffSection
        staff={staff}
        ownerAccountId={settings.ownerAccountId}
        currentUserId={user?.id}
        onInvite={inviteStaffMember}
        onEdit={updateStaffMember}
        onDeactivate={deactivateStaffMember}
      />
    </div>
  )
}
