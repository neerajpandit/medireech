import { ChevronRight, FileStack, Package, Truck } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '../../../../components/feedback/ErrorState'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Pagination } from '../../../../components/ui/Pagination'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { StatCard } from '../../../../components/ui/StatCard'
import { formatCurrency, formatDate, formatDateTime } from '../../../../utils/format'
import { routePaths } from '../../../../routes/routePaths'
import { pharmacyApi } from '../../../../services/pharmacyApi'
import { useSuppliers } from '../../context/SuppliersProvider'
import {
  mapSupplierPurchaseSummary,
  UNASSIGNED_SUPPLIER_FILTER,
  UNASSIGNED_SUPPLIER_LABEL,
} from '../../utils/supplierPurchaseMappers'
import { SupplierPurchaseDetailDrawer } from './SupplierPurchaseDetailDrawer'

const PAGE_SIZE = 12

export function SupplierPurchaseHistoryPanel({
  supplierId: fixedSupplierId,
  supplierName: fixedSupplierName,
  variant = 'page',
}) {
  const { ensureLoaded, suppliers } = useSuppliers()
  const [supplierFilter, setSupplierFilter] = useState(fixedSupplierId || '')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 })
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [selectedId, setSelectedId] = useState(null)
  const [pickerSuppliers, setPickerSuppliers] = useState([])

  const activeSupplierId =
    fixedSupplierId || (supplierFilter === UNASSIGNED_SUPPLIER_FILTER ? UNASSIGNED_SUPPLIER_FILTER : supplierFilter) || undefined
  const showSupplierColumn = !fixedSupplierId

  useEffect(() => {
    if (variant === 'page') ensureLoaded()
  }, [ensureLoaded, variant])

  useEffect(() => {
    if (!showSupplierColumn) return
    pharmacyApi
      .listPurchaseSupplierOptions()
      .then((data) => setPickerSuppliers(data.suppliers || []))
      .catch(() => setPickerSuppliers([]))
  }, [showSupplierColumn])

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debounced, activeSupplierId])

  const load = useCallback(async () => {
    setLoadState({ status: 'loading', error: null })
    try {
      const result = await pharmacyApi.listSupplierPurchases({
        page,
        limit: PAGE_SIZE,
        supplierId: activeSupplierId,
        search: debounced || undefined,
      })
      setRows((result.data.purchases || []).map(mapSupplierPurchaseSummary))
      setMeta({
        total: result.meta?.total ?? 0,
        totalPages: result.meta?.totalPages ?? 1,
      })
      setLoadState({ status: 'success', error: null })
    } catch (error) {
      setLoadState({ status: 'error', error: error.message ?? 'Could not load purchase history' })
    }
  }, [activeSupplierId, debounced, page])

  useEffect(() => {
    load()
  }, [load])

  const pageStats = useMemo(() => {
    const pageValue = rows.reduce((sum, row) => sum + (row.netPayable || 0), 0)
    const units = rows.reduce((sum, row) => sum + (row.totalQuantity || 0), 0)
    const uniqueSuppliers = new Set(rows.map((row) => row.supplierId).filter(Boolean)).size
    return { pageValue, units, uniqueSuppliers }
  }, [rows])

  const supplierOptions = useMemo(() => {
    const fromPicker =
      pickerSuppliers.length > 0
        ? pickerSuppliers
        : suppliers.filter((row) => row.isActive !== false)
    return [
      { value: '', label: 'All purchases' },
      { value: UNASSIGNED_SUPPLIER_FILTER, label: UNASSIGNED_SUPPLIER_LABEL },
      ...fromPicker.map((row) => ({
        value: row.id,
        label: row.isSelf ? row.name : row.name,
      })),
    ]
  }, [pickerSuppliers, suppliers])

  const selectedRow = rows.find((row) => row.id === selectedId)

  const columns = [
    ...(showSupplierColumn
      ? [
          {
            key: 'supplier',
            header: 'Supplier',
            className: 'min-w-[11rem]',
            render: (row) => (
              <div className="max-w-[14rem]">
                {row.supplierId ? (
                  <Link
                    to={routePaths.pharmacy.supplierDetail(row.supplierId)}
                    className="font-medium text-ink hover:text-primary"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {row.supplierName}
                  </Link>
                ) : (
                  <span className="font-medium text-ink">{row.supplierName || UNASSIGNED_SUPPLIER_LABEL}</span>
                )}
                {row.supplierGstin ? <p className="mt-0.5 text-xs text-muted">{row.supplierGstin}</p> : null}
              </div>
            ),
          },
        ]
      : []),
    {
      key: 'receipt',
      header: 'Receipt / invoice',
      className: 'min-w-[10rem]',
      render: (row) => (
        <div>
          <p className="font-mono text-sm font-medium text-ink">{row.receiptNumber}</p>
          <p className="mt-0.5 text-xs text-muted">
            {row.invoiceNumber ? `Invoice ${row.invoiceNumber}` : 'No invoice number'}
            {row.invoiceDate ? ` · ${formatDate(row.invoiceDate)}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'received',
      header: 'Received',
      render: (row) => (
        <div>
          <span className="text-sm text-ink">{formatDate(row.createdAt)}</span>
          <span className="mt-0.5 block text-xs text-muted">{formatDateTime(row.createdAt).split(', ')[1]}</span>
        </div>
      ),
    },
    {
      key: 'lines',
      header: 'Medicines',
      render: (row) => (
        <span className="text-sm text-ink">
          {row.lineCount} lines · <span className="tabular-nums">{row.totalQuantity}</span> units
        </span>
      ),
    },
    {
      key: 'net',
      header: 'Net payable',
      className: 'text-right',
      render: (row) => <span className="font-semibold tabular-nums text-ink">{formatCurrency(row.netPayable)}</span>,
    },
    {
      key: 'action',
      header: '',
      className: 'w-10 text-right',
      render: () => <ChevronRight className="ml-auto h-4 w-4 text-muted" aria-hidden />,
    },
  ]

  const isEmbedded = variant === 'embedded'

  return (
    <div className="space-y-4">
      {!isEmbedded ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label={activeSupplierId ? 'Receipts (this supplier)' : 'Total receipts'}
            value={meta.total}
            hint="Goods received records"
            icon={FileStack}
            tone="info"
          />
          <StatCard
            label="On this page"
            value={formatCurrency(pageStats.pageValue)}
            hint={`${rows.length} receipt(s) shown`}
            icon={Truck}
            tone="primary"
          />
          <StatCard
            label="Units received"
            value={pageStats.units}
            hint={showSupplierColumn ? `${pageStats.uniqueSuppliers} supplier(s) on page` : fixedSupplierName || ''}
            icon={Package}
            tone="success"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">Purchase history</h2>
            <p className="text-sm text-muted">Receipts linked to batches for future returns.</p>
          </div>
          <Button to={routePaths.pharmacy.supplierPurchases} variant="outline" size="sm">
            View all suppliers
          </Button>
        </div>
      )}

      <Card className="overflow-hidden p-0">
        <div className="grid gap-4 border-b border-line bg-canvas/40 p-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="grid gap-4 sm:grid-cols-2">
            <SearchInput
              label="Search"
              placeholder="Supplier, receipt, invoice, medicine, batch"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {showSupplierColumn ? (
              <Select
                label="Supplier"
                options={supplierOptions}
                value={supplierFilter}
                onChange={(event) => setSupplierFilter(event.target.value)}
              />
            ) : null}
          </div>
          {!isEmbedded ? (
            <Button to={routePaths.pharmacy.inventoryAddManual} variant="secondary" className="shrink-0">
              Record purchase
            </Button>
          ) : null}
        </div>

        {loadState.status === 'loading' && !rows.length ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : null}

        {loadState.status === 'error' ? (
          <div className="p-4">
            <ErrorState description={loadState.error} onRetry={load} />
          </div>
        ) : null}

        {loadState.status !== 'error' && loadState.status !== 'loading' && !rows.length ? (
          <EmptyState
            title="No purchase receipts yet"
            description={
              fixedSupplierId
                ? `Save a manual purchase with ${fixedSupplierName || 'this supplier'} selected on the invoice header.`
                : 'Choose a supplier when posting stock from manual purchase entry.'
            }
            action={<Button to={routePaths.pharmacy.inventoryAddManual}>Add purchase</Button>}
          />
        ) : null}

        {rows.length ? (
          <>
            <div className="md:hidden divide-y divide-line">
              {rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  className="flex w-full gap-3 p-4 text-left transition hover:bg-canvas/50"
                  onClick={() => setSelectedId(row.id)}
                >
                  <div className="min-w-0 flex-1">
                    {showSupplierColumn ? (
                      <p className="font-medium text-ink">{row.supplierName}</p>
                    ) : null}
                    <p className="font-mono text-sm text-ink">{row.receiptNumber}</p>
                    <p className="mt-1 text-xs text-muted">
                      {formatDateTime(row.createdAt)} · {row.lineCount} lines
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-ink">{formatCurrency(row.netPayable)}</p>
                    <ChevronRight className="ml-auto mt-2 h-4 w-4 text-muted" />
                  </div>
                </button>
              ))}
            </div>
            <div className="hidden md:block">
              <DataTable columns={columns} rows={rows} getRowKey={(row) => row.id} onRowClick={(row) => setSelectedId(row.id)} />
            </div>
          </>
        ) : null}

        {meta.totalPages > 1 ? (
          <Pagination className="border-t border-line p-4" page={page} pageCount={meta.totalPages} onPageChange={setPage} />
        ) : null}
      </Card>

      <SupplierPurchaseDetailDrawer
        open={Boolean(selectedId)}
        purchaseId={selectedId}
        supplierName={selectedRow?.supplierName || fixedSupplierName}
        onClose={() => setSelectedId(null)}
      />
    </div>
  )
}