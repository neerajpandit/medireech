import { Mail, UserCheck, UserCog, Users, Building2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { OwnerAccountStatusBadge, OwnerInvitationStatusBadge } from '../components/owners/OwnerStatusBadges'
import { usePharmacyOwners } from '../context/PharmacyOwnersProvider'
import { canCreateInvitation } from '../utils/ownerQueries'
import {
  buildOwnerDirectoryRows,
  calculateOwnerKpis,
  filterOwnerDirectory,
  paginateOwnerRows,
  sortOwnerDirectory,
} from '../utils/ownerQueries'

const PAGE_SIZE = 8

export function PharmacyOwnersList() {
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Pharmacy Owner Accounts'
  const description =
<<<<<<< HEAD
    route?.handle?.description ?? 'Create and manage primary owner accounts for approved MediReech pharmacies.'
=======
    route?.handle?.description ?? 'Create and manage primary owner accounts for approved MediReach pharmacies.'
>>>>>>> origin/feature/frontend-integration

  const {
    loadState,
    pharmacies,
    ownerRecords,
    invitations,
    credentials,
    ensureLoaded,
    resendInvitation,
    revokeInvitation,
    resolveEffectiveInvitationStatus,
  } = usePharmacyOwners()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [sortKey, setSortKey] = useState('createdAt')
  const [sortDirection, setSortDirection] = useState('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const directory = useMemo(
    () => buildOwnerDirectoryRows(pharmacies, ownerRecords, invitations),
    [pharmacies, ownerRecords, invitations],
  )

  const kpis = useMemo(
    () => calculateOwnerKpis(pharmacies, ownerRecords, invitations),
    [pharmacies, ownerRecords, invitations],
  )

  const filtered = useMemo(() => {
    const rows = filterOwnerDirectory(directory, { search, status })
    return sortOwnerDirectory(rows, sortKey, sortDirection)
  }, [directory, search, status, sortKey, sortDirection])

  const { rows: pageRows, page: safePage, pageCount } = paginateOwnerRows(filtered, page, PAGE_SIZE)

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <PageLoadingState label="Loading owner accounts…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load owner accounts" description={loadState.error} onRetry={ensureLoaded} />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          isSuperAdmin ? (
            <Button to={routePaths.admin.pharmacyOwnersCreate}>Create owner invitation</Button>
          ) : null
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Approved pharmacies" value={kpis.approvedPharmacies} icon={Building2} tone="primary" />
        <StatCard label="Owner setup pending" value={kpis.ownerSetupPending} icon={UserCog} tone="pending" />
        <StatCard label="Invitations sent" value={kpis.invitationsSent} icon={Mail} tone="info" />
        <StatCard label="Active owners" value={kpis.activeOwners} icon={UserCheck} tone="primary" />
        <StatCard label="Invitation expired" value={kpis.invitationExpired} icon={Users} tone="pending" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 md:grid-cols-3">
          <SearchInput label="Search" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { value: '', label: 'All' },
              { value: 'setup_pending', label: 'Owner setup pending' },
              { value: 'invitation_pending', label: 'Invitation pending' },
              { value: 'invitation_expired', label: 'Invitation expired' },
              { value: 'active_owners', label: 'Active owners' },
              { value: 'inactive_owners', label: 'Inactive owners' },
            ]}
          />
          <Select
            label="Sort"
            value={`${sortKey}:${sortDirection}`}
            onChange={(event) => {
              const [key, direction] = event.target.value.split(':')
              setSortKey(key)
              setSortDirection(direction)
            }}
            options={[
              { value: 'createdAt:desc', label: 'Newest first' },
              { value: 'createdAt:asc', label: 'Oldest first' },
              { value: 'name:asc', label: 'Pharmacy A–Z' },
            ]}
          />
        </div>
      </Card>

      <Card title="Owner directory" padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                {[
                  'Pharmacy',
                  'Registration ID',
                  'Owner',
                  'Email',
                  'Mobile',
                  'Account',
                  'Invitation',
                  'Created',
                  'Actions',
                ].map((header) => (
                  <th key={header} className="px-5 py-3 font-medium">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map(({ owner, pharmacy, invitation, invitationStatus, eligible }) => {
                const createCheck = canCreateInvitation(pharmacy, owner, invitations, credentials)
                const pendingInv = invitation?.status === 'PENDING' ? invitation : null
                const effectiveInvStatus =
                  pendingInv && resolveEffectiveInvitationStatus(pendingInv) === 'EXPIRED'
                    ? 'EXPIRED'
                    : invitationStatus

                return (
                  <tr key={owner.id} className="border-b border-line">
                    <td className="px-5 py-3 font-medium">{pharmacy.pharmacy.name}</td>
                    <td className="px-5 py-3">{pharmacy.registrationId}</td>
                    <td className="px-5 py-3">{owner.fullName}</td>
                    <td className="px-5 py-3">{owner.email}</td>
                    <td className="px-5 py-3">{owner.mobile}</td>
                    <td className="px-5 py-3">
                      <OwnerAccountStatusBadge status={owner.accountStatus} />
                    </td>
                    <td className="px-5 py-3">
                      <OwnerInvitationStatusBadge status={effectiveInvStatus} />
                    </td>
                    <td className="px-5 py-3">{owner.createdAt?.slice(0, 10) ?? '—'}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="ghost" to={routePaths.admin.pharmacyOwnerDetail(owner.id)}>
                          View details
                        </Button>
                        {isSuperAdmin && createCheck.ok && eligible ? (
                          <Button size="sm" variant="outline" to={`${routePaths.admin.pharmacyOwnersCreate}?pharmacy=${pharmacy.id}`}>
                            Create invitation
                          </Button>
                        ) : null}
                        {isSuperAdmin && pendingInv && effectiveInvStatus === 'PENDING' ? (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => resendInvitation(pendingInv.id, adminName)}>
                              Resend
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => revokeInvitation(pendingInv.id, adminName)}>
                              Revoke
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length > PAGE_SIZE ? (
          <div className="border-t border-line px-5 py-4">
            <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} />
          </div>
        ) : null}
      </Card>
    </div>
  )
}
