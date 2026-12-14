const PRIORITY_RANK = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }

export function calculateSupportKpis(tickets, dateRange) {
  let rows = tickets
  if (dateRange) {
    rows = rows.filter((t) => {
      const time = new Date(t.createdAt).getTime()
      return time >= dateRange.start.getTime() && time <= dateRange.end.getTime()
    })
  }
  const openStatuses = new Set(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_FOR_PHARMACY', 'ESCALATED'])
  return {
    total: rows.length,
    open: rows.filter((t) => openStatuses.has(t.status)).length,
    unassigned: rows.filter((t) => !t.assignedAdminId && openStatuses.has(t.status)).length,
    inProgress: rows.filter((t) => t.status === 'IN_PROGRESS').length,
    waitingCustomer: rows.filter((t) => t.status === 'WAITING_FOR_CUSTOMER').length,
    escalated: rows.filter((t) => t.status === 'ESCALATED').length,
    resolved: rows.filter((t) => t.status === 'RESOLVED').length,
    closed: rows.filter((t) => t.status === 'CLOSED').length,
  }
}

export function resolveSupportDateRange(preset, customStart, customEnd) {
  if (!preset) return null
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  if (preset === 'last7') {
    const start = new Date(end)
    start.setDate(start.getDate() - 7)
    start.setHours(0, 0, 0, 0)
    return { start, end }
  }
  if (preset === 'last30') {
    const start = new Date(end)
    start.setDate(start.getDate() - 30)
    start.setHours(0, 0, 0, 0)
    return { start, end }
  }
  if (preset === 'custom' && customStart && customEnd) {
    const start = new Date(customStart)
    start.setHours(0, 0, 0, 0)
    const endCustom = new Date(customEnd)
    endCustom.setHours(23, 59, 59, 999)
    return { start, end: endCustom }
  }
  return null
}

export function filterSupportTickets(tickets, filters) {
  const search = filters.search.trim().toLowerCase()
  return tickets.filter((ticket) => {
    if (filters.status && ticket.status !== filters.status) return false
    if (filters.priority && ticket.priority !== filters.priority) return false
    if (filters.category && ticket.category !== filters.category) return false
    if (filters.requesterType && ticket.requester.type !== filters.requesterType) return false
    if (filters.assignedAdminId === 'unassigned' && ticket.assignedAdminId) return false
    if (filters.assignedAdminId && filters.assignedAdminId !== 'unassigned' && ticket.assignedAdminId !== filters.assignedAdminId)
      return false
    if (filters.escalatedOnly && ticket.status !== 'ESCALATED') return false
    if (filters.escalationFilter === 'escalated' && ticket.status !== 'ESCALATED') return false
    if (filters.escalationFilter === 'not_escalated') {
      const neverEscalated = ticket.status !== 'ESCALATED' && !(ticket.escalationHistory?.length > 0)
      if (!neverEscalated) return false
    }
    if (filters.escalationFilter === 'resolved') {
      const hasResolvedEscalation =
        ticket.escalationHistory?.some((entry) => entry.resolvedAt) &&
        ticket.status !== 'ESCALATED'
      if (!hasResolvedEscalation) return false
    }
    if (!search) return true
    const haystack = [
      ticket.id,
      ticket.subject,
      ticket.requester.name,
      ticket.requester.id,
      ticket.relatedPharmacyId,
      ticket.relatedReservationId,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })
}

export function sortSupportTickets(tickets, sortKey) {
  const copy = [...tickets]
  copy.sort((a, b) => {
    if (sortKey === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
    if (sortKey === 'priority') return (PRIORITY_RANK[b.priority] ?? 0) - (PRIORITY_RANK[a.priority] ?? 0)
    if (sortKey === 'oldest_unresolved') {
      const open = (t) => !['RESOLVED', 'CLOSED'].includes(t.status)
      if (open(a) && !open(b)) return -1
      if (!open(a) && open(b)) return 1
      return new Date(a.createdAt) - new Date(b.createdAt)
    }
    if (sortKey === 'updated') return new Date(b.updatedAt) - new Date(a.updatedAt)
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
  return copy
}

export function paginateRows(rows, page, pageSize) {
  const total = rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), page: safePage, pageCount, total }
}

export function adminNameById(adminUsers, adminId) {
  if (!adminId) return 'Unassigned'
  return adminUsers.find((a) => a.id === adminId)?.fullName ?? adminId
}
