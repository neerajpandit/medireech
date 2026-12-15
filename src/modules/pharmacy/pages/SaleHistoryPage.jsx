import { History, Receipt } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Skeleton } from '../../../components/ui/Skeleton'
import { formatCurrency, formatDateTime } from '../../../utils/format'
import { routePaths } from '../../../routes/routePaths'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { SaleDetailDrawer } from '../components/sales/SaleDetailDrawer'
import { SaleHistoryMobileList } from '../components/sales/SaleHistoryMobileList'
import { mapSaleFromApi } from '../utils/saleMappers'

const PAGE_SIZE = 15

export function SaleHistoryPage() {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 })
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [selectedSaleId, setSelectedSaleId] = useState(null)
  const [pharmacyName, setPharmacyName] = useState('')

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => window.clearTimeout(handle)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const loadSales = useCallback(async () => {
    setLoadState({ status: 'loading', error: null })
    try {
      const result = await pharmacyApi.listOfflineSales({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
      })
      setRows((result.data.sales || []).map(mapSaleFromApi))
      setMeta({
        total: result.meta?.total ?? 0,
        totalPages: result.meta?.totalPages ?? 1,
      })
      setLoadState({ status: 'success', error: null })
    } catch (error) {
      setLoadState({ status: 'error', error: error.message ?? 'Could not load sales' })
    }
  }, [debouncedSearch, page])

  useEffect(() => {
    loadSales()
  }, [loadSales])

  useEffect(() => {
    pharmacyApi
      .getMyProfile()
      .then((profile) => setPharmacyName(profile?.pharmacyName || ''))
      .catch(() => {})
  }, [])

  const columns = [
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'billNumber',
      header: 'Bill no.',
      render: (row) => <span className="font-mono text-sm">{row.billNumber}</span>,
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.patientName}</p>
          {row.patientMobile ? <p className="text-xs text-muted">{row.patientMobile}</p> : null}
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) => row.lineCount,
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (row) => row.paymentLabel,
    },
    {
      key: 'total',
      header: 'Total',
      render: (row) => <span className="font-medium tabular-nums">{formatCurrency(row.grandTotal)}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Sale history"
        description="Past counter bills with patient details and totals."
        actions={
          <Button to={routePaths.pharmacy.counterSale} variant="secondary">
            <Receipt className="h-4 w-4" aria-hidden />
            New sale
          </Button>
        }
      />

      <Card className="mt-6 p-4">
        <SearchInput
          label="Search bills"
          placeholder="Bill number, patient name, or mobile"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Card>

      {loadState.status === 'loading' && rows.length === 0 ? (
        <Card className="mt-4 p-6">
          <Skeleton className="mb-3 h-8 w-1/3" />
          <Skeleton className="h-48 w-full" />
        </Card>
      ) : null}

      {loadState.status === 'error' ? (
        <div className="mt-4">
          <ErrorState description={loadState.error} onRetry={loadSales} />
        </div>
      ) : null}

      {loadState.status !== 'error' ? (
        <Card className="mt-4 overflow-hidden p-0">
          {rows.length === 0 && loadState.status === 'success' ? (
            <EmptyState
              icon={History}
              title="No sales yet"
              description="Completed counter bills will appear here."
              action={
                <Button to={routePaths.pharmacy.counterSale}>
                  Create first sale
                </Button>
              }
            />
          ) : (
            <>
              <div className="hidden lg:block">
                <DataTable
                  columns={columns}
                  rows={rows}
                  getRowKey={(row) => row.id}
                  onRowClick={(row) => setSelectedSaleId(row.id)}
                />
              </div>
              <SaleHistoryMobileList
                rows={rows}
                emptyTitle="No sales yet"
                emptyDescription="Completed counter bills will appear here."
                onSelect={(row) => setSelectedSaleId(row.id)}
              />
            </>
          )}
        </Card>
      ) : null}

      {meta.totalPages > 1 ? (
        <Pagination className="mt-4" page={page} pageCount={meta.totalPages} onPageChange={setPage} />
      ) : null}

      <SaleDetailDrawer
        open={Boolean(selectedSaleId)}
        saleId={selectedSaleId}
        pharmacyName={pharmacyName}
        onClose={() => setSelectedSaleId(null)}
      />
    </div>
  )
}