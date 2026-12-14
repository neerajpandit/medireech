import { useEffect, useMemo, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable } from '../../../components/ui/DataTable'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Pagination } from '../../../components/ui/Pagination'
import { SearchInput } from '../../../components/ui/SearchInput'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import { TICKET_CATEGORY_LABELS, TICKET_PRIORITY_LABELS, TICKET_STATUS_LABELS } from '../../../constants/supportTickets'
import { routePaths } from '../../../routes/routePaths'
import { formatDateTime } from '../../../utils/format'
import { TicketPriorityBadge } from '../components/support/TicketPriorityBadge'
import { TicketStatusBadge } from '../components/support/TicketStatusBadge'
import { useAdminManagement } from '../context/AdminManagementProvider'
import { useSupportTickets } from '../context/SupportTicketsProvider'
import {
  adminNameById,
  calculateSupportKpis,
  filterSupportTickets,
  paginateRows,
  resolveSupportDateRange,
  sortSupportTickets,
} from '../utils/supportTicketQueries'

export function SupportTicketsPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)
  const { loadState, tickets, ensureLoaded } = useSupportTickets()
  const { adminUsers, ensureLoaded: loadAdmins } = useAdminManagement()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [category, setCategory] = useState('')
  const [requesterType, setRequesterType] = useState('')
  const [assignedAdminId, setAssignedAdminId] = useState('')
  const [datePreset, setDatePreset] = useState('')
  const [escalationFilter, setEscalationFilter] = useState('')
  const [sortKey, setSortKey] = useState('newest')
  const [page, setPage] = useState(1)
  const pageSize = 8

  useEffect(() => {
    ensureLoaded()
    loadAdmins()
  }, [ensureLoaded, loadAdmins])

  const onFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setPage(1)
  }

  const dateRange = useMemo(() => resolveSupportDateRange(datePreset, '', ''), [datePreset])
  const kpis = useMemo(() => calculateSupportKpis(tickets, dateRange), [tickets, dateRange])

  const filtered = useMemo(() => {
    const rows = filterSupportTickets(tickets, {
      search,
      status,
      priority,
      category,
      requesterType,
      assignedAdminId,
      escalationFilter,
    })
    return sortSupportTickets(rows, sortKey)
  }, [tickets, search, status, priority, category, requesterType, assignedAdminId, escalationFilter, sortKey])

  const resetFilters = () => {
    setSearch('')
    setStatus('')
    setPriority('')
    setCategory('')
    setRequesterType('')
    setAssignedAdminId('')
    setEscalationFilter('')
    setSortKey('newest')
    setPage(1)
  }

  const { rows: pageRows, page: safePage, pageCount, total } = paginateRows(filtered, page, pageSize)

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return <PageLoadingState label="Loading support tickets…" />
  }
  if (loadState.status === 'error') {
    return <ErrorState title="Could not load tickets" description={loadState.error} onRetry={ensureLoaded} />
  }

  const columns = [
    { key: 'id', header: 'Ticket ID', render: (row) => <span className="font-medium">{row.id}</span> },
    { key: 'subject', header: 'Subject' },
    {
      key: 'requester',
      header: 'Requester',
      render: (row) => (
        <div>
          <p>{row.requester.name}</p>
          <p className="text-xs text-muted">{row.requester.type}</p>
        </div>
      ),
    },
    {
      key: 'ref',
      header: 'Reference',
      render: (row) => row.relatedReservationId ?? row.relatedPharmacyId ?? '—',
    },
    { key: 'category', header: 'Category', render: (row) => TICKET_CATEGORY_LABELS[row.category] },
    { key: 'priority', header: 'Priority', render: (row) => <TicketPriorityBadge priority={row.priority} /> },
    {
      key: 'assignee',
      header: 'Assigned admin',
      render: (row) => adminNameById(adminUsers, row.assignedAdminId),
    },
    { key: 'created', header: 'Created', render: (row) => formatDateTime(row.createdAt) },
    { key: 'updated', header: 'Updated', render: (row) => formatDateTime(row.updatedAt) },
    { key: 'status', header: 'Status', render: (row) => <TicketStatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => <Button size="sm" variant="outline" to={routePaths.admin.supportTicketDetail(row.id)}>View</Button>,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title={route?.handle?.title ?? 'Support & Complaints'} description={route?.handle?.description} />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tickets" value={kpis.total} tone="primary" />
        <StatCard label="Open tickets" value={kpis.open} tone="info" />
        <StatCard label="Unassigned" value={kpis.unassigned} tone="pending" />
        <StatCard label="In progress" value={kpis.inProgress} tone="info" />
        <StatCard label="Waiting for customer" value={kpis.waitingCustomer} tone="pending" />
        <StatCard label="Escalated" value={kpis.escalated} tone="danger" />
        <StatCard label="Resolved" value={kpis.resolved} tone="success" />
        <StatCard label="Closed" value={kpis.closed} tone="neutral" />
      </section>
      <Card title="Filters">
        <div className="grid gap-4 lg:grid-cols-3">
          <SearchInput label="Search" value={search} onChange={onFilterChange(setSearch)} placeholder="Ticket, subject, requester, IDs" />
          <Select label="Status" value={status} onChange={onFilterChange(setStatus)} options={[{ value: '', label: 'All' }, ...Object.entries(TICKET_STATUS_LABELS).map(([v, l]) => ({ value: v, label: l }))]} />
          <Select label="Priority" value={priority} onChange={onFilterChange(setPriority)} options={[{ value: '', label: 'All' }, ...Object.entries(TICKET_PRIORITY_LABELS).map(([v, l]) => ({ value: v, label: l }))]} />
          <Select label="Category" value={category} onChange={onFilterChange(setCategory)} options={[{ value: '', label: 'All' }, ...Object.entries(TICKET_CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))]} />
          <Select label="Requester type" value={requesterType} onChange={onFilterChange(setRequesterType)} options={[{ value: '', label: 'All' }, { value: 'CUSTOMER', label: 'Customer' }, { value: 'PHARMACY', label: 'Pharmacy' }]} />
          <Select label="Date range (KPIs)" value={datePreset} onChange={(e) => setDatePreset(e.target.value)} options={[{ value: '', label: 'All time' }, { value: 'last7', label: 'Last 7 days' }, { value: 'last30', label: 'Last 30 days' }]} />
          <Select
            label="Assigned admin"
            value={assignedAdminId}
            onChange={onFilterChange(setAssignedAdminId)}
            options={[
              { value: '', label: 'Any assignee' },
              { value: 'unassigned', label: 'Unassigned' },
              ...adminUsers.map((a) => ({ value: a.id, label: a.fullName })),
            ]}
          />
          <Select
            label="Escalation"
            value={escalationFilter}
            onChange={onFilterChange(setEscalationFilter)}
            options={[
              { value: '', label: 'All' },
              { value: 'escalated', label: 'Escalated' },
              { value: 'not_escalated', label: 'Not escalated' },
              { value: 'resolved', label: 'Escalation resolved' },
            ]}
          />
          <Select label="Sort" value={sortKey} onChange={onFilterChange(setSortKey)} options={[{ value: 'newest', label: 'Newest' }, { value: 'oldest', label: 'Oldest' }, { value: 'priority', label: 'Highest priority' }, { value: 'updated', label: 'Recently updated' }]} />
          <div className="flex items-end">
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        </div>
      </Card>
      <Card title="Support directory" padded={false}>
        <div className="hidden lg:block">
          <DataTable columns={columns} rows={pageRows} getRowKey={(row) => row.id} emptyTitle="No tickets" emptyDescription="No support tickets match filters." />
        </div>
        <div className="p-4 lg:hidden">
          {pageRows.length ? (
            <ul className="space-y-3">
              {pageRows.map((row) => (
                <li key={row.id} className="rounded-xl border border-border bg-surface p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{row.subject}</p>
                      <p className="text-xs text-muted">{row.id}</p>
                    </div>
                    <TicketStatusBadge status={row.status} />
                  </div>
                  <p className="mt-2 text-sm text-muted">{row.requester.name}</p>
                  <Button className="mt-3" size="sm" variant="outline" to={routePaths.admin.supportTicketDetail(row.id)}>
                    View
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No tickets" description="No support tickets match filters." />
          )}
        </div>
        {total > 0 ? <Pagination page={safePage} pageCount={pageCount} total={total} pageSize={pageSize} onPageChange={setPage} /> : null}
      </Card>
    </div>
  )
}
