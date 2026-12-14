import { Download, ScrollText } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useMatches } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { Input } from '../../../components/ui/Input'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { AUDIT_CATEGORY_LABELS } from '../../../constants/auditLogs'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { useAdminManagement } from '../context/AdminManagementProvider'
import { paginateRows, resolveSupportDateRange } from '../utils/supportTicketQueries'

function filterAuditLogs(logs, filters, dateRange) {
  const search = filters.search.trim().toLowerCase()
  return logs.filter((log) => {
    if (filters.category && log.category !== filters.category) return false
    if (filters.result && log.result !== filters.result) return false
    if (dateRange) {
      const time = new Date(log.timestamp).getTime()
      if (time < dateRange.start.getTime() || time > dateRange.end.getTime()) return false
    }
    if (!search) return true
    const haystack = [
      log.id,
      log.actorName,
      log.action,
      log.targetEntity,
      log.targetId,
      log.metadata?.ticketId,
      log.metadata?.ticketReference,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })
}

function buildAuditCsv(logs) {
  const header = ['ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Category', 'Target', 'Target ID', 'Result']
  const rows = logs.map((log) =>
    [log.id, log.timestamp, log.actorName, log.actorRole, log.action, log.category, log.targetEntity, log.targetId, log.result]
      .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
      .join(','),
  )
  return [header.join(','), ...rows].join('\n')
}

export function AuditLogsPage() {
  const user = useAuth()
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const { loadState, auditLogs, ensureLoaded } = useAdminManagement()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [result, setResult] = useState('')
  const [datePreset, setDatePreset] = useState('')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const dateRange = useMemo(
    () => resolveSupportDateRange(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd],
  )

  const filtered = useMemo(
    () => filterAuditLogs(auditLogs, { search, category, result }, dateRange),
    [auditLogs, search, category, result, dateRange],
  )

  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, 10)

  if (user?.role !== ROLES.SUPER_ADMIN) {
    return <Navigate to={routePaths.admin.dashboard} replace />
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return <PageLoadingState label="Loading audit logs…" />
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load audit logs" description={loadState.error} onRetry={ensureLoaded} />
  }

  const exportCsv = () => {
    if (!filtered.length) {
      toast.message('Nothing to export')
      return
    }
    const csv = buildAuditCsv(filtered)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'audit-logs-export.csv'
    link.click()
    URL.revokeObjectURL(url)
    toast.success('Audit CSV downloaded (mock)')
  }

  const columns = [
    { key: 'id', header: 'Log ID', render: (row) => <span className="font-medium">{row.id}</span> },
    { key: 'timestamp', header: 'Timestamp', render: (row) => formatDateTime(row.timestamp) },
    { key: 'actor', header: 'Actor', render: (row) => `${row.actorName} (${row.actorRole})` },
    { key: 'action', header: 'Action' },
    { key: 'category', header: 'Category', render: (row) => AUDIT_CATEGORY_LABELS[row.category] ?? row.category },
    {
      key: 'target',
      header: 'Target',
      render: (row) => `${row.targetEntity} · ${row.targetId}`,
    },
    { key: 'result', header: 'Result' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button size="sm" variant="outline" to={routePaths.admin.auditLogDetail(row.id)}>
          View
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Audit logs'}
        description={route?.handle?.description ?? 'Sensitive action history.'}
        actions={
          <Button variant="outline" leftIcon={<Download className="h-4 w-4" />} onClick={exportCsv}>
            Export CSV
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total entries" value={auditLogs.length} icon={ScrollText} tone="primary" />
        <StatCard label="Filtered results" value={filtered.length} tone="info" />
        <StatCard label="Success results" value={filtered.filter((l) => l.result === 'SUCCESS').length} tone="success" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 lg:grid-cols-3">
          <SearchInput label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Actor, action, target" />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[{ value: '', label: 'All categories' }, ...Object.entries(AUDIT_CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))]}
          />
          <Select
            label="Result"
            value={result}
            onChange={(e) => setResult(e.target.value)}
            options={[
              { value: '', label: 'All results' },
              { value: 'SUCCESS', label: 'Success' },
              { value: 'FAILURE', label: 'Failure' },
            ]}
          />
          <Select
            label="Date range"
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value)}
            options={[
              { value: '', label: 'Any date' },
              { value: 'last7', label: 'Last 7 days' },
              { value: 'last30', label: 'Last 30 days' },
              { value: 'custom', label: 'Custom range' },
            ]}
          />
          {datePreset === 'custom' ? (
            <>
              <Input label="From" type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
              <Input label="To" type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </>
          ) : null}
        </div>
      </Card>

      <Card title="Audit log table" padded={false}>
        <DataTable columns={columns} rows={pageRows} getRowKey={(row) => row.id} emptyTitle="No audit entries" emptyDescription="Sensitive actions will appear here." />
        {total > 0 ? <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={10} onPageChange={setPage} /> : null}
      </Card>
    </div>
  )
}
