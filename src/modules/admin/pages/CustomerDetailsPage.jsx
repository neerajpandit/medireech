import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { CustomerActivityTimeline } from '../components/customers/CustomerActivityTimeline'
import { CustomerDetailTabs } from '../components/customers/CustomerDetailTabs'
import { CustomerReservations } from '../components/customers/CustomerReservations'
import { CustomerStatusBadge } from '../components/customers/CustomerStatusBadge'
import { CustomerStatusModal } from '../components/customers/CustomerStatusModal'
import { CustomerSupport } from '../components/customers/CustomerSupport'
import { useCustomers } from '../context/CustomersProvider'
import { getTotalReservations } from '../utils/customerQueries'
import { getAvailableStatusActions } from '../utils/customerAccountWorkflow'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{value ?? '—'}</dd>
    </div>
  )
}

export function CustomerDetailsPage() {
  const { customerId } = useParams()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const adminName = user?.name ?? 'Admin'

  const { ensureLoaded, loadState, getCustomerById, updateAccountStatus } = useCustomers()
  const [activeTab, setActiveTab] = useState('overview')
  const [statusAction, setStatusAction] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const customer = getCustomerById(customerId)
  const actions = useMemo(
    () => (customer ? getAvailableStatusActions(customer.accountStatus) : []),
    [customer],
  )

  const recentActivity = useMemo(
    () => [...(customer?.activityHistory ?? [])].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5),
    [customer],
  )

  if (loadState.status === 'success' && !customer) {
    return <Navigate to={routePaths.admin.customers} replace />
  }

  if (!customer) return null

  const handleStatusConfirm = (reason) => {
    if (statusAction === 'restrict') updateAccountStatus(customer.id, 'RESTRICTED', reason, adminName)
    if (statusAction === 'deactivate') updateAccountStatus(customer.id, 'DEACTIVATED', reason, adminName)
    if (statusAction === 'reactivate') updateAccountStatus(customer.id, 'ACTIVE', reason, adminName)
    setStatusAction(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.fullName}
        description={customer.customerId}
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.customers}>
            Back to directory
          </Button>
        }
      />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <CustomerStatusBadge status={customer.accountStatus} />
        {customer.statusReason ? <p className="text-sm text-muted">{customer.statusReason}</p> : null}
        {isSuperAdmin ? (
          <div className="flex flex-wrap gap-2">
            {actions.includes('restrict') ? (
              <Button variant="outline" onClick={() => setStatusAction('restrict')}>
                Restrict account
              </Button>
            ) : null}
            {actions.includes('deactivate') ? (
              <Button variant="danger" onClick={() => setStatusAction('deactivate')}>
                Deactivate account
              </Button>
            ) : null}
            {actions.includes('reactivate') ? (
              <Button onClick={() => setStatusAction('reactivate')}>Reactivate account</Button>
            ) : null}
          </div>
        ) : null}
      </Card>

      <CustomerDetailTabs activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'overview' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Customer profile">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Customer ID" value={customer.customerId} />
              <Field label="Full name" value={customer.fullName} />
              <Field label="Email" value={customer.email} />
              <Field label="Mobile" value={customer.mobile} />
              <Field label="City" value={customer.city} />
              <Field label="State" value={customer.state} />
              <Field label="Registration date" value={formatDateTime(customer.registeredAt)} />
              <Field label="Last activity" value={formatDateTime(customer.lastActivityAt)} />
              <Field label="Total reservations" value={getTotalReservations(customer)} />
            </dl>
            <p className="mt-4 text-xs text-muted">
              Email and mobile are read-only in this admin phase. Backend audit logging is required for changes.
            </p>
          </Card>
          <Card title="Recent account activity">
            <CustomerActivityTimeline history={recentActivity} />
          </Card>
        </div>
      ) : null}

      {activeTab === 'reservations' ? (
        <Card title="Reservation history" description="Read-only. Prescription contents are not displayed.">
          <CustomerReservations reservations={customer.reservations} />
        </Card>
      ) : null}

      {activeTab === 'activity' ? (
        <Card title="Activity history">
          <CustomerActivityTimeline history={customer.activityHistory} />
        </Card>
      ) : null}

      {activeTab === 'support' ? (
        <Card title="Support & complaints">
          <CustomerSupport tickets={customer.supportTickets} />
        </Card>
      ) : null}

      {isSuperAdmin ? (
        <CustomerStatusModal
          open={Boolean(statusAction)}
          action={statusAction}
          customer={customer}
          onClose={() => setStatusAction(null)}
          onConfirm={handleStatusConfirm}
        />
      ) : null}
    </div>
  )
}
