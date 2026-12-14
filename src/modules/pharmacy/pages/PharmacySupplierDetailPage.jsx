import { FileStack, IndianRupee, Package, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { StatCard } from '../../../components/ui/StatCard'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { formatCurrency, formatDate } from '../../../utils/format'
import { SupplierPurchaseHistoryPanel } from '../components/suppliers/SupplierPurchaseHistoryPanel'
import { SupplierTransactionHistory } from '../components/suppliers/SupplierTransactionHistory'
import { useSuppliers } from '../context/SuppliersProvider'
import { canManageSuppliers, canDeactivateSuppliers } from '../utils/supplierPermissions'
import { mapSupplierFromApi } from '../utils/supplierMappers'
import { SUPPLIER_CATEGORIES, SUPPLIER_PAYMENT_METHODS } from '../utils/supplierConstants'

export function PharmacySupplierDetailPage() {
  const { supplierId } = useParams()
  const user = useAuth()
  const { deactivateSupplier } = useSuppliers()
  const [supplier, setSupplier] = useState(null)
  const [loadState, setLoadState] = useState({ status: 'loading', error: null })

  useEffect(() => {
    setLoadState({ status: 'loading', error: null })
    pharmacyApi
      .getSupplier(supplierId)
      .then((data) => {
        setSupplier(mapSupplierFromApi(data.supplier))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Supplier not found' })
      })
  }, [supplierId])

  const managePermission = canManageSuppliers(user)
  const deactivatePermission = canDeactivateSuppliers(user)

  if (loadState.status === 'loading') {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (loadState.status === 'error' || !supplier) {
    return (
      <ErrorState
        title="Supplier not found"
        description={loadState.error ?? 'This supplier does not exist.'}
        action={<Button to={routePaths.pharmacy.suppliers}>Back to suppliers</Button>}
      />
    )
  }

  const fin = supplier.financials ?? {}
  const categoryLabel =
    SUPPLIER_CATEGORIES.find((row) => row.value === supplier.category)?.label ??
    (supplier.category || '—')
  const paymentMethodLabels = (supplier.preferredPaymentMethods || [])
    .map((value) => SUPPLIER_PAYMENT_METHODS.find((row) => row.value === value)?.label ?? value)
    .join(' · ')

  return (
    <div className="space-y-6">
      <PageHeader
        title={supplier.name}
        description={supplier.isActive ? 'Active supplier' : 'Inactive supplier'}
        actions={
          <>
            {managePermission.ok ? (
              <Button to={routePaths.pharmacy.supplierEdit(supplier.id)}>Edit</Button>
            ) : null}
            <Button variant="outline" to={routePaths.pharmacy.suppliers}>
              Back to list
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total purchases"
          value={fin.totalPurchases ?? fin.purchaseInvoiceCount ?? 0}
          hint={`${formatCurrency(fin.totalAmountPurchased ?? fin.totalPurchaseValue ?? 0)} purchased`}
          icon={FileStack}
          tone="info"
        />
        <StatCard
          label="Stock received"
          value={fin.totalStockReceived ?? 0}
          hint="Units on purchase receipts"
          icon={Package}
          tone="success"
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(fin.outstandingBalance ?? 0)}
          hint={`Overdue ${formatCurrency(fin.overdueAmount ?? 0)}`}
          icon={Wallet}
          tone="warning"
        />
        <StatCard
          label="Total paid"
          value={formatCurrency(fin.totalPaid ?? 0)}
          hint="Supplier payments (Phase 3)"
          icon={IndianRupee}
          tone="primary"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Contact & compliance">
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-muted">Contact person</dt>
              <dd className="font-medium text-ink">{supplier.contactPerson || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Phone</dt>
              <dd className="font-medium text-ink">
                {[supplier.phone, supplier.alternatePhone].filter(Boolean).join(' · ') || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="font-medium text-ink">{supplier.email || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Category</dt>
              <dd className="font-medium text-ink">{categoryLabel}</dd>
            </div>
            <div>
              <dt className="text-muted">GSTIN</dt>
              <dd className="font-medium text-ink">{supplier.gstin || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Drug licence</dt>
              <dd className="font-medium text-ink">
                {supplier.drugLicenseNumber || '—'}
                {supplier.drugLicenseExpiry ? ` · expires ${formatDate(supplier.drugLicenseExpiry)}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Address</dt>
              <dd className="font-medium text-ink">
                {[supplier.addressLine, supplier.city, supplier.state, supplier.pincode].filter(Boolean).join(', ') ||
                  '—'}
              </dd>
            </div>
          </dl>
        </Card>

        <Card title="Business terms">
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-muted">Payment terms</dt>
              <dd className="font-medium text-ink">{supplier.paymentTerms || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Credit days / limit</dt>
              <dd className="font-medium text-ink">
                {supplier.creditDays ?? '—'} days
                {supplier.creditLimit !== '' && supplier.creditLimit != null
                  ? ` · limit ${formatCurrency(supplier.creditLimit)}`
                  : ''}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Opening balance</dt>
              <dd className="font-medium text-ink">{formatCurrency(supplier.openingBalance ?? 0)}</dd>
            </div>
            <div>
              <dt className="text-muted">Preferred payment</dt>
              <dd className="font-medium text-ink">{paymentMethodLabels || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted">Last purchase</dt>
              <dd className="font-medium text-ink">
                {fin.lastPurchaseDate ? formatDate(fin.lastPurchaseDate) : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Last payment</dt>
              <dd className="font-medium text-ink">{fin.lastPaymentDate ? formatDate(fin.lastPaymentDate) : '—'}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <SupplierTransactionHistory supplierId={supplier.id} />

      <SupplierPurchaseHistoryPanel supplierId={supplier.id} supplierName={supplier.name} variant="embedded" />

      {supplier.notes ? (
        <Card title="Notes">
          <p className="text-sm text-ink whitespace-pre-wrap">{supplier.notes}</p>
        </Card>
      ) : null}

      {supplier.isActive && deactivatePermission.ok ? (
        <Button variant="outline" onClick={() => deactivateSupplier(supplier.id, user)}>
          Deactivate supplier
        </Button>
      ) : null}
    </div>
  )
}