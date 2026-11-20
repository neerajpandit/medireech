import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { SERVICE_AREA_STATUS } from '../../../constants/serviceAreas'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { serviceAreaPharmacyLinks } from '../data/serviceAreas.mock'
import { useServiceAreas } from '../context/ServiceAreasProvider'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function ServiceAreaDetailPage() {
  const { areaId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const actor = { name: user?.name ?? 'Admin', role: user?.role }

  const { ensureLoaded, loadState, getAreaById, setAreaStatus } = useServiceAreas()
  const [statusConfirmOpen, setStatusConfirmOpen] = useState(false)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const area = getAreaById(areaId)
  const linkedPharmacies = serviceAreaPharmacyLinks[areaId] ?? []

  if (loadState.status === 'success' && !area) {
    return <Navigate to={routePaths.admin.serviceAreas} replace />
  }

  if (!area) return null

  const toggleStatus = () => {
    const next = area.status === SERVICE_AREA_STATUS.ACTIVE ? SERVICE_AREA_STATUS.INACTIVE : SERVICE_AREA_STATUS.ACTIVE
    setAreaStatus(area.id, next, actor)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={area.name}
        description={`${area.city}, ${area.state}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {isSuperAdmin ? (
              <Button variant="outline" to={routePaths.admin.serviceAreaEdit(area.id)}>
                Edit
              </Button>
            ) : null}
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.serviceAreas}>
              Back
            </Button>
          </div>
        }
      />

      <Card className="flex flex-wrap items-center gap-3">
        <Badge tone={area.status === SERVICE_AREA_STATUS.ACTIVE ? 'success' : 'neutral'}>{area.status}</Badge>
        {area.customerSearchEnabled ? <Badge tone="info">Customer search</Badge> : null}
        {area.pharmacyOnboardingAllowed ? <Badge tone="primary">Pharmacy onboarding</Badge> : null}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Details">
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Area ID" value={area.id} />
            <Field label="Country" value={area.country} />
            <Field label="State" value={area.state} />
            <Field label="District" value={area.district} />
            <Field label="City" value={area.city} />
            <Field label="Created" value={formatDateTime(area.createdAt)} />
            <Field label="Updated" value={formatDateTime(area.updatedAt)} />
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted">Description</dt>
              <dd className="text-sm text-ink">{area.description || '—'}</dd>
            </div>
          </dl>
        </Card>

        <Card title="PIN coverage">
          {area.pinCodes?.length ? (
            <div className="flex flex-wrap gap-2">
              {area.pinCodes.map((pin) => (
                <Badge key={pin} tone="neutral">
                  {pin}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No PIN codes assigned.</p>
          )}
        </Card>
      </div>

      <Card title="Pharmacy coverage (mock links)">
        {linkedPharmacies.length ? (
          <ul className="space-y-2">
            {linkedPharmacies.map((pharmacyId) => (
              <li key={pharmacyId}>
                <Button variant="ghost" size="sm" className="h-auto px-0" to={routePaths.admin.pharmacyDetail(pharmacyId)}>
                  {pharmacyId}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No pharmacies linked in mock data for this area.</p>
        )}
      </Card>

      <Card title="Activity">
        {area.activityHistory?.length ? (
          <ul className="space-y-2 text-sm">
            {area.activityHistory.map((entry, index) => (
              <li key={`${entry.at}-${index}`} className="rounded-lg border border-border p-3">
                <p>{entry.summary}</p>
                <p className="text-xs text-muted">
                  {formatDateTime(entry.at)} · {entry.actor}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No activity recorded.</p>
        )}
      </Card>

      {isSuperAdmin ? (
        <Card title="Super Admin controls">
          <Button
            variant={area.status === SERVICE_AREA_STATUS.ACTIVE ? 'danger' : 'primary'}
            onClick={() => setStatusConfirmOpen(true)}
          >
            {area.status === SERVICE_AREA_STATUS.ACTIVE ? 'Deactivate area' : 'Activate area'}
          </Button>
          <ConfirmDialog
            open={statusConfirmOpen}
            title={area.status === SERVICE_AREA_STATUS.ACTIVE ? 'Deactivate service area?' : 'Activate service area?'}
            description="Mock status change only — backend enforcement required in production."
            confirmLabel={area.status === SERVICE_AREA_STATUS.ACTIVE ? 'Deactivate' : 'Activate'}
            tone={area.status === SERVICE_AREA_STATUS.ACTIVE ? 'danger' : 'primary'}
            onClose={() => setStatusConfirmOpen(false)}
            onConfirm={() => {
              toggleStatus()
              setStatusConfirmOpen(false)
            }}
          />
        </Card>
      ) : null}
    </div>
  )
}
