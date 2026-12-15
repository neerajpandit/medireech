import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/EmptyState'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatCurrency } from '../../../utils/format'
import { useSuppliers } from '../context/SuppliersProvider'
import { canManageSuppliers, canDeactivateSuppliers } from '../utils/supplierPermissions'

export function PharmacySuppliersPage() {
  const user = useAuth()
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)
  const { loadState, suppliers, ensureLoaded, retryLoad, deactivateSupplier } = useSuppliers()
  const [search, setSearch] = useState('')
  const managePermission = canManageSuppliers(user)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const filtered = useMemo(() => {
    const term = String(search ?? '').trim().toLowerCase()
    const registered = suppliers.filter((supplier) => !supplier.isSelf)
    if (!term) return registered
    return registered.filter((supplier) =>
      [supplier.name, supplier.contactPerson, supplier.gstin, supplier.phone]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [search, suppliers])

  const mobileRows = filtered.map((row) => (
    <Card key={row.id} className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-ink">{row.name}</p>
          <p className="text-sm text-muted">{row.gstin || 'No GSTIN'} · {row.paymentTerms || 'Payment terms not set'}</p>
          <p className="mt-2 text-sm text-muted">
            Outstanding {formatCurrency(row.financials?.outstandingBalance ?? 0)}
          </p>
        </div>
        <span className={`text-xs font-medium ${row.isActive ? 'text-success' : 'text-muted'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" to={routePaths.pharmacy.supplierDetail(row.id)}>
          View
        </Button>
        {managePermission.ok ? (
          <Button size="sm" variant="ghost" to={routePaths.pharmacy.supplierEdit(row.id)}>
            Edit
          </Button>
        ) : null}
      </div>
    </Card>
  ))

  const columns = [
    { key: 'name', header: 'Supplier', render: (row) => <span className="font-medium">{row.name}</span> },
    { key: 'gstin', header: 'GSTIN', render: (row) => row.gstin || '—' },
    { key: 'contact', header: 'Contact', render: (row) => row.contactPerson || row.phone || '—' },
    { key: 'paymentTerms', header: 'Payment terms', render: (row) => row.paymentTerms || '—' },
    {
      key: 'outstanding',
      header: 'Outstanding',
      render: (row) => formatCurrency(row.financials?.outstandingBalance ?? 0),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (row.isActive ? 'Active' : 'Inactive'),
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" to={routePaths.pharmacy.supplierDetail(row.id)}>
            View
          </Button>
          {managePermission.ok ? (
            <Button size="sm" variant="ghost" to={routePaths.pharmacy.supplierEdit(row.id)}>
              Edit
            </Button>
          ) : null}
          {row.isActive && canDeactivateSuppliers(user).ok ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => deactivateSupplier(row.id, user)}
            >
              Deactivate
            </Button>
          ) : null}
        </div>
      ),
    },
  ]

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Suppliers'} description={route?.handle?.description} />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Suppliers'} description={route?.handle?.description} />
        <ErrorState title="Could not load suppliers" description={loadState.error} onRetry={retryLoad} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Suppliers'}
        description="Wholesale and distributor contacts for this pharmacy. Purchase invoices and balances connect in the next phase."
        actions={
          managePermission.ok ? (
            <Button to={routePaths.pharmacy.supplierNew}>Add supplier</Button>
          ) : null
        }
      />

      <SearchInput
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search suppliers"
        className="max-w-md"
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No suppliers yet"
          description="Add distributors and wholesalers to prepare purchase entry."
          action={
            managePermission.ok ? (
              <Button to={routePaths.pharmacy.supplierNew}>Add supplier</Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">{mobileRows}</div>
          <div className="hidden md:block">
            <DataTable columns={columns} rows={filtered} getRowKey={(row) => row.id} />
          </div>
        </>
      )}
    </div>
  )
}