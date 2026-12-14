export function calculateSuggestionKpis(suggestions) {
  return suggestions.reduce(
    (acc, row) => {
      acc.total += 1
      if (row.status === 'PENDING_REVIEW') acc.pending += 1
      if (row.status === 'ACTION_REQUIRED') acc.actionRequired += 1
      if (row.status === 'APPROVED') acc.approved += 1
      if (row.status === 'REJECTED') acc.rejected += 1
      return acc
    },
    { total: 0, pending: 0, actionRequired: 0, approved: 0, rejected: 0 },
  )
}

export function resolveSubmissionDateRange(preset, customStart, customEnd) {
  if (!preset) return null
  const now = new Date()
  now.setHours(23, 59, 59, 999)
  if (preset === 'last7') {
    const start = new Date(now)
    start.setDate(start.getDate() - 7)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'last30') {
    const start = new Date(now)
    start.setDate(start.getDate() - 30)
    start.setHours(0, 0, 0, 0)
    return { start, end: now }
  }
  if (preset === 'custom' && customStart && customEnd) {
    const start = new Date(customStart)
    start.setHours(0, 0, 0, 0)
    const end = new Date(customEnd)
    end.setHours(23, 59, 59, 999)
    return { start, end }
  }
  return null
}

export function filterSuggestions(suggestions, filters, dateRange) {
  const search = filters.search.trim().toLowerCase()
  return suggestions.filter((row) => {
    if (filters.status && row.status !== filters.status) return false
    if (filters.pharmacyId && row.pharmacyId !== filters.pharmacyId) return false
    if (dateRange) {
      const submitted = new Date(row.submittedAt)
      if (submitted < dateRange.start || submitted > dateRange.end) return false
    }
    if (!search) return true
    const haystack = [
      row.id,
      row.medicineName,
      row.brandName,
      row.genericName,
      row.pharmacyName,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })
}

export function sortSuggestions(rows, direction = 'desc') {
  const copy = [...rows]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((a, b) => factor * (new Date(a.submittedAt) - new Date(b.submittedAt)))
  return copy
}

export function paginateRows(rows, page, pageSize) {
  const total = rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), page: safePage, pageCount, total }
}

export function uniquePharmacyFilterOptions(suggestions) {
  const map = new Map()
  for (const row of suggestions) {
    if (!map.has(row.pharmacyId)) map.set(row.pharmacyId, row.pharmacyName)
  }
  return [...map.entries()].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label))
}

export function isTerminalSuggestionStatus(status) {
  return status === 'APPROVED' || status === 'REJECTED'
}
