import { ArrowDownLeft, ArrowUpRight, History, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { Pagination } from '../../../components/ui/Pagination'
import { Skeleton } from '../../../components/ui/Skeleton'
import { StatCard } from '../../../components/ui/StatCard'
import { formatDate, formatDateTime, formatNumber } from '../../../utils/format'
import { routePaths } from '../../../routes/routePaths'
import { MovementDetailDrawer } from '../components/inventory/MovementDetailDrawer'
import { MovementDirectionBadge, MovementTypeBadge } from '../components/inventory/MovementTypeBadge'
import { MovementFilters } from '../components/inventory/MovementFilters'
import { useInventory } from '../context/InventoryProvider'
import {
  buildMovementKpis,
  enrichMovementRow,
  filterMovements,
  paginateMovements,
  sortMovements,
} from '../utils/stockMovementQueries'

const PAGE_SIZE = 10

export function PharmacyStockMovementsPage() {
  const { loadState, medicines, batches, movements, ensureLoaded, retryLoad } = useInventory()
  const [searchQuery, setSearchQuery] = useState('')
  const [movementType, setMovementType] = useState('')
  const [direction, setDirection] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [performedBy, setPerformedBy] = useState('')
  const [sortKey, setSortKey] = useState('movementDate')
  const [sortDirection, setSortDirection] = useState('desc')
  const [page, setPage] = useState(1)
  const [selectedMovement, setSelectedMovement] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const medicineById = useMemo(() => Object.fromEntries(medicines.map((row) => [row.id, row])), [medicines])
  const batchById = useMemo(() => Object.fromEntries(batches.map((row) => [row.id, row])), [batches])

  const enriched = useMemo(
    () => movements.map((row) => enrichMovementRow(row, { medicineById, batchById })),
    [movements, medicineById, batchById],
  )

  const kpis = useMemo(() => buildMovementKpis(enriched), [enriched])

  const filtered = useMemo(() => {
    const narrowed = filterMovements(enriched, {
      searchQuery,
      movementType,
      direction,
      dateFrom,
      dateTo,
      performedBy,
    })
    return sortMovements(narrowed, sortKey, sortDirection)
  }, [
    enriched,
    searchQuery,
    movementType,
    direction,
    dateFrom,
    dateTo,
    performedBy,
    sortKey,
    sortDirection,
  ])

  const { rows: pageRows, page: safePage, pageCount } = paginateMovements(filtered, page, PAGE_SIZE)

  const resetFilters = () => {
    setSearchQuery('')
    setMovementType('')
    setDirection('')
    setDateFrom('')
    setDateTo('')
    setPerformedBy('')
    setSortKey('movementDate')
    setSortDirection('desc')
    setPage(1)
  }

  const columns = [
    {
      key: 'movementDate',
      header: 'Date & time',
      render: (row) => formatDateTime(row.movementDate),
    },
    {
      key: 'medicine',
      header: 'Medicine',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.medicineName}</p>
          <p className="text-xs text-muted">Batch {row.batchNumber}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <MovementTypeBadge movementType={row.movementType} />,
    },
    {
      key: 'direction',
      header: 'Direction',
      render: (row) => <MovementDirectionBadge direction={row.direction} />,
    },
    {
      key: 'quantity',
      header: 'Qty',
      className: 'tabular-nums',
      render: (row) => (
        <span className={row.direction === 'OUT' ? 'text-danger' : 'text-primary'}>
          {row.direction === 'OUT' ? '−' : '+'}
          {formatNumber(row.quantity)}
        </span>
      ),
    },
    {
      key: 'beforeAfter',
      header: 'Before → After',
      className: 'tabular-nums hidden lg:table-cell',
      render: (row) => `${formatNumber(row.quantityBefore)} → ${formatNumber(row.quantityAfter)}`,
    },
    {
      key: 'reason',
      header: 'Reason',
      className: 'max-w-[10rem] truncate hidden md:table-cell',
      render: (row) => row.reason,
    },
    {
      key: 'performedBy',
      header: 'By',
      className: 'hidden xl:table-cell',
      render: (row) => row.performedBy,
    },
    {
      key: 'reference',
      header: 'Reference',
      className: 'hidden xl:table-cell',
      render: (row) => row.referenceLabel ?? '—',
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <Button size="sm" variant="ghost" onClick={() => setSelectedMovement(row)}>
          Details
        </Button>
      ),
    },
  ]

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title="Stock movements" description="Append-only ledger of inventory quantity changes." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-card" />
          ))}
        </div>
        <Card padded={false}>
          <Skeleton className="m-5 h-64 w-full rounded-lg" />
        </Card>
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <Card>
        <ErrorState title="Could not load stock movements" description={loadState.error} onRetry={retryLoad} />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock movements"
        description="Append-only ledger. Mock frontend updates batch quantity and movement rows together; production requires atomic DB transactions."
        actions={
          <Button variant="outline" to={routePaths.pharmacy.inventory}>
            Back to inventory
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total stock in (units)" value={kpis.stockIn} icon={ArrowDownLeft} tone="success" />
        <StatCard label="Total stock out (units)" value={kpis.stockOut} icon={ArrowUpRight} tone="danger" />
        <StatCard label="Adjustments recorded" value={kpis.adjustmentCount} icon={SlidersHorizontal} tone="info" />
        <StatCard
          label="Latest movement"
          value={kpis.latestDate ? formatDate(kpis.latestDate) : '—'}
          icon={History}
          tone="primary"
        />
      </section>

      <Card title="Movement history" padded={false}>
        <div className="p-4 sm:p-5">
          <MovementFilters
            searchQuery={searchQuery}
            onSearchQueryChange={(value) => {
              setSearchQuery(value)
              setPage(1)
            }}
            movementType={movementType}
            onMovementTypeChange={(value) => {
              setMovementType(value)
              setPage(1)
            }}
            direction={direction}
            onDirectionChange={(value) => {
              setDirection(value)
              setPage(1)
            }}
            dateFrom={dateFrom}
            onDateFromChange={(value) => {
              setDateFrom(value)
              setPage(1)
            }}
            dateTo={dateTo}
            onDateToChange={(value) => {
              setDateTo(value)
              setPage(1)
            }}
            performedBy={performedBy}
            onPerformedByChange={(value) => {
              setPerformedBy(value)
              setPage(1)
            }}
            sortKey={sortKey}
            onSortKeyChange={setSortKey}
            sortDirection={sortDirection}
            onSortDirectionChange={setSortDirection}
            onReset={resetFilters}
          />
        </div>
        <div className="hidden md:block [&_table]:min-w-[1250px] [&_th]:whitespace-nowrap [&_td]:whitespace-nowrap [&_th]:px-3 [&_td]:px-3">
          <DataTable
            columns={columns}
            rows={pageRows}
            getRowKey={(row) => row.id}
            emptyTitle="No movements yet"
            emptyDescription="Opening balances appear for mock batches. Adjustments create new ledger rows."
          />
        </div>
        <ul className="space-y-3 p-4 md:hidden">
          {pageRows.map((row) => (
            <li key={row.id} className="rounded-lg border border-line p-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{row.medicineName}</p>
                  <p className="text-muted">{formatDateTime(row.movementDate)}</p>
                </div>
                <MovementDirectionBadge direction={row.direction} />
              </div>
              <p className="mt-2 text-muted">{row.movementLabel}</p>
              <p className="tabular-nums text-ink">
                {row.direction === 'OUT' ? '−' : '+'}
                {formatNumber(row.quantity)} ({formatNumber(row.quantityBefore)} → {formatNumber(row.quantityAfter)})
              </p>
              <Button size="sm" variant="ghost" className="mt-2" onClick={() => setSelectedMovement(row)}>
                View details
              </Button>
            </li>
          ))}
        </ul>
        {filtered.length > 0 ? (
          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        ) : null}
      </Card>

      <MovementDetailDrawer
        open={Boolean(selectedMovement)}
        movement={selectedMovement}
        onClose={() => setSelectedMovement(null)}
      />
    </div>
  )
}
