import { useCallback, useEffect, useMemo, useState } from 'react'
import { ErrorState } from '../../../../components/feedback/ErrorState'
import { Card } from '../../../../components/ui/Card'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Input } from '../../../../components/ui/Input'
import { Pagination } from '../../../../components/ui/Pagination'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Select } from '../../../../components/ui/Select'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { Badge } from '../../../../components/ui/Badge'
import { formatCurrency, formatDate } from '../../../../utils/format'
import { pharmacyApi } from '../../../../services/pharmacyApi'

const TX_TYPE_LABELS = {
  OPENING_BALANCE: 'Opening balance',
  PURCHASE_INVOICE: 'Purchase invoice',
}

const PAYMENT_STATUS_TONES = {
  UNPAID: 'warning',
  PARTIALLY_PAID: 'info',
  PAID: 'success',
  OVERDUE: 'error',
}

const PAGE_SIZE = 10

export function SupplierTransactionHistory({ supplierId }) {
  const [page, setPage] = useState(1)
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ totalPages: 1, total: 0 })
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })

  useEffect(() => {
    const handle = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(handle)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debounced, type, from, to])

  const load = useCallback(async () => {
    if (!supplierId) return
    setLoadState({ status: 'loading', error: null })
    try {
      const result = await pharmacyApi.listSupplierTransactions(supplierId, {
        page,
        limit: PAGE_SIZE,
        type: type || undefined,
        search: debounced || undefined,
        from: from || undefined,
        to: to || undefined,
      })
      setRows(result.data.transactions || [])
      setMeta({
        total: result.meta?.total ?? 0,
        totalPages: result.meta?.totalPages ?? 1,
      })
      setLoadState({ status: 'success', error: null })
    } catch (error) {
      setLoadState({ status: 'error', error: error.message ?? 'Could not load transactions' })
    }
  }, [supplierId, page, type, debounced, from, to])

  useEffect(() => {
    load()
  }, [load])

  const typeOptions = useMemo(
    () => [
      { value: '', label: 'All types' },
      { value: 'OPENING_BALANCE', label: 'Opening balance' },
      { value: 'PURCHASE_INVOICE', label: 'Purchase invoice' },
    ],
    [],
  )

  const columns = [
    {
      key: 'date',
      header: 'Date',
      render: (row) => formatDate(row.date),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => TX_TYPE_LABELS[row.transactionType] ?? row.transactionType,
    },
    {
      key: 'ref',
      header: 'Reference',
      render: (row) => (
        <div>
          <p className="font-mono text-sm">{row.reference}</p>
          {row.invoiceNumber ? <p className="text-xs text-muted">Inv {row.invoiceNumber}</p> : null}
        </div>
      ),
    },
    {
      key: 'desc',
      header: 'Description',
      className: 'min-w-[12rem]',
      render: (row) => <span className="text-sm text-muted">{row.description}</span>,
    },
    {
      key: 'debit',
      header: 'Debit',
      className: 'text-right',
      render: (row) => (row.debit ? formatCurrency(row.debit) : '—'),
    },
    {
      key: 'credit',
      header: 'Credit',
      className: 'text-right',
      render: (row) => (row.credit ? formatCurrency(row.credit) : '—'),
    },
    {
      key: 'balance',
      header: 'Balance',
      className: 'text-right',
      render: (row) => <span className="font-medium tabular-nums">{formatCurrency(row.runningBalance)}</span>,
    },
    {
      key: 'status',
      header: 'Payment',
      render: (row) =>
        row.paymentStatus && row.paymentStatus !== 'N_A' ? (
          <Badge tone={PAYMENT_STATUS_TONES[row.paymentStatus] ?? 'neutral'}>
            {row.paymentStatus.replace(/_/g, ' ')}
          </Badge>
        ) : (
          '—'
        ),
    },
  ]

  const mobileRows = rows.map((row) => (
    <div key={`${row.reference}-${row.date}`} className="rounded-lg border border-line p-3 text-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-ink">{TX_TYPE_LABELS[row.transactionType] ?? row.transactionType}</p>
          <p className="font-mono text-xs text-muted">{row.reference}</p>
          <p className="mt-1 text-xs text-muted">{formatDate(row.date)}</p>
        </div>
        <Badge tone={PAYMENT_STATUS_TONES[row.paymentStatus] ?? 'neutral'}>
          {row.paymentStatus?.replace(/_/g, ' ') ?? '—'}
        </Badge>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-muted">Debit</dt>
          <dd>{row.debit ? formatCurrency(row.debit) : '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Credit</dt>
          <dd>{row.credit ? formatCurrency(row.credit) : '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Balance</dt>
          <dd className="font-semibold">{formatCurrency(row.runningBalance)}</dd>
        </div>
      </dl>
    </div>
  ))

  return (
    <Card title="Transaction history" description="Chronological ledger from opening balance and purchase receipts.">
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          label="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Reference, invoice, description"
        />
        <Select label="Type" options={typeOptions} value={type} onChange={(event) => setType(event.target.value)} />
        <Input label="From date" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <Input label="To date" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
      </div>

      {loadState.status === 'loading' && !rows.length ? <Skeleton className="h-32 w-full" /> : null}
      {loadState.status === 'error' ? <ErrorState description={loadState.error} onRetry={load} /> : null}
      {loadState.status === 'success' && !rows.length ? (
        <EmptyState title="No transactions yet" description="Purchase receipts and opening balance appear here." />
      ) : null}

      {rows.length ? (
        <>
          <div className="space-y-3 md:hidden">{mobileRows}</div>
          <div className="hidden md:block">
            <DataTable columns={columns} rows={rows} getRowKey={(row) => `${row.reference}-${row.date}`} />
          </div>
          {meta.totalPages > 1 ? (
            <Pagination className="mt-4" page={page} pageCount={meta.totalPages} onPageChange={setPage} />
          ) : null}
        </>
      ) : null}
    </Card>
  )
}