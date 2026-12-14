import { useMemo, useState } from 'react'
import { Pagination } from '../../../../components/ui/Pagination'
import { enrichBatchRow } from '../../utils/inventoryCalculations'
import { filterMedicineBatches, paginateBatchRows, sortMedicineBatches } from '../../utils/batchQueries'
import { BatchFilters } from './BatchFilters'
import { BatchMobileList } from './BatchMobileList'
import { BatchTable } from './BatchTable'

const BATCH_PAGE_SIZE = 6

export function MedicineBatchSection({
  medicineId,
  batches,
  canManage,
  onView,
  onAdjust,
  emptyTitle,
  emptyDescription,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [batchStatus, setBatchStatus] = useState('')
  const [expiryStatus, setExpiryStatus] = useState('')
  const [sortKey, setSortKey] = useState('fefo')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)

  const enriched = useMemo(() => batches.map((batch) => enrichBatchRow(batch)), [batches])

  const filtered = useMemo(() => {
    const narrowed = filterMedicineBatches(enriched, { searchQuery, batchStatus, expiryStatus })
    return sortMedicineBatches(narrowed, sortKey, sortDirection)
  }, [enriched, searchQuery, batchStatus, expiryStatus, sortKey, sortDirection])

  const { rows: pageRows, page: safePage, pageCount } = paginateBatchRows(filtered, page, BATCH_PAGE_SIZE)

  const hasFilters = searchQuery || batchStatus || expiryStatus

  const resetFilters = () => {
    setSearchQuery('')
    setBatchStatus('')
    setExpiryStatus('')
    setSortKey('fefo')
    setSortDirection('asc')
    setPage(1)
  }

  const emptyTitleResolved =
    enriched.length === 0 ? emptyTitle : hasFilters ? 'No matching batches' : emptyTitle
  const emptyDescriptionResolved =
    enriched.length === 0
      ? emptyDescription
      : hasFilters
        ? 'Try clearing filters or add a new batch.'
        : emptyDescription

  return (
    <>
      {enriched.length > 0 ? (
        <BatchFilters
          searchQuery={searchQuery}
          onSearchQueryChange={(value) => {
            setSearchQuery(value)
            setPage(1)
          }}
          batchStatus={batchStatus}
          onBatchStatusChange={(value) => {
            setBatchStatus(value)
            setPage(1)
          }}
          expiryStatus={expiryStatus}
          onExpiryStatusChange={(value) => {
            setExpiryStatus(value)
            setPage(1)
          }}
          sortKey={sortKey}
          onSortKeyChange={setSortKey}
          sortDirection={sortDirection}
          onSortDirectionChange={setSortDirection}
          onReset={resetFilters}
        />
      ) : null}
      <BatchTable
        medicineId={medicineId}
        rows={pageRows}
        canManage={canManage}
        showQuarantine={enriched.some((row) => row.quarantinedQuantity != null)}
        onView={onView}
        onAdjust={onAdjust}
        emptyTitle={emptyTitleResolved}
        emptyDescription={emptyDescriptionResolved}
      />
      <BatchMobileList
        medicineId={medicineId}
        rows={pageRows}
        canManage={canManage}
        onView={onView}
        onAdjust={onAdjust}
        emptyTitle={emptyTitleResolved}
        emptyDescription={emptyDescriptionResolved}
      />
      {filtered.length > BATCH_PAGE_SIZE ? (
        <Pagination
          page={safePage}
          pageCount={pageCount}
          total={filtered.length}
          pageSize={BATCH_PAGE_SIZE}
          onPageChange={setPage}
        />
      ) : null}
    </>
  )
}
