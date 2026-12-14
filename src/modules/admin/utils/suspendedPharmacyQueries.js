import { SUSPENSION_REASON_CATEGORIES } from '../../../constants/suspension'

export function resolveSuspensionDateRange(preset, customStart, customEnd, now = new Date()) {
  if (preset === 'custom') {
    if (!customStart || !customEnd) return null
    const start = new Date(customStart)
    start.setHours(0, 0, 0, 0)
    const end = new Date(customEnd)
    end.setHours(23, 59, 59, 999)
    return { start, end }
  }
  const end = new Date(now)
  end.setHours(23, 59, 59, 999)
  let start = new Date(now)
  start.setHours(0, 0, 0, 0)
  if (preset === 'thisMonth') {
    start.setDate(1)
    return { start, end }
  }
  if (preset === 'last30') {
    start.setDate(start.getDate() - 29)
    return { start, end }
  }
  return null
}

export function isWithinRange(isoDate, range) {
  if (!range || !isoDate) return true
  const time = new Date(isoDate).getTime()
  return time >= range.start.getTime() && time <= range.end.getTime()
}

export function buildSuspendedRows(pharmacies, enrichments, requests) {
  return pharmacies
    .filter((pharmacy) => pharmacy.suspensionStatus === 'SUSPENDED')
    .map((pharmacy) => {
      const enrichment = enrichments[pharmacy.id] ?? null
      const pharmacyRequests = requests.filter((req) => req.pharmacyId === pharmacy.id)
      const activeRequest =
        pharmacyRequests.find((req) => !['APPROVED', 'REJECTED'].includes(req.status)) ?? null
      return { pharmacy, enrichment, activeRequest, requests: pharmacyRequests }
    })
}

export function calculateSuspendedKpis(pharmacies, enrichments, requests, suspensionHistory, now = new Date()) {
  const suspended = pharmacies.filter((p) => p.suspensionStatus === 'SUSPENDED')
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const suspendedThisMonth = suspended.filter((p) => {
    const date = enrichments[p.id]?.effectiveDate ?? p.suspension?.at
    return date && new Date(date) >= monthStart
  }).length

  const pendingReview = suspended.filter((p) => enrichments[p.id]?.review?.status === 'PENDING_REVIEW').length

  const reactivationRequests = requests.filter((req) => !['APPROVED', 'REJECTED'].includes(req.status)).length

  let previouslyReactivated = 0
  Object.values(suspensionHistory).forEach((entries) => {
    if (entries.some((entry) => entry.type === 'reactivation_approved')) previouslyReactivated += 1
  })

  return {
    totalSuspended: suspended.length,
    suspendedThisMonth,
    pendingReview,
    reactivationRequests,
    previouslyReactivated,
  }
}

export function filterSuspendedRows(rows, filters, suspensionRange) {
  const query = filters.search.trim().toLowerCase()
  return rows.filter(({ pharmacy, enrichment, activeRequest }) => {
    if (filters.reviewFilter === 'pending' && enrichment?.review?.status !== 'PENDING_REVIEW') return false
    if (filters.reviewFilter === 'under_review' && enrichment?.review?.status !== 'UNDER_REVIEW') return false
    if (filters.reviewFilter === 'action_required') {
      const match =
        enrichment?.review?.status === 'ACTION_REQUIRED' || activeRequest?.status === 'ACTION_REQUIRED'
      if (!match) return false
    }
    if (filters.reviewFilter === 'reactivation_requested') {
      if (!activeRequest || activeRequest.initiationType !== 'PHARMACY_INITIATED') return false
    }
    if (filters.reasonCategory && enrichment?.suspensionCategory !== filters.reasonCategory) return false
    if (filters.city && pharmacy.address.city.toLowerCase() !== filters.city.toLowerCase()) return false
    if (filters.state && pharmacy.address.state.toLowerCase() !== filters.state.toLowerCase()) return false
    if (filters.initiationType && enrichment?.review?.initiationType !== filters.initiationType) return false

    const effectiveDate = enrichment?.effectiveDate ?? pharmacy.suspension?.at
    if (!isWithinRange(effectiveDate, suspensionRange)) return false

    if (!query) return true
    const haystack = [
      pharmacy.pharmacy.name,
      pharmacy.registrationId,
      pharmacy.owner.fullName,
      pharmacy.owner.email,
      pharmacy.owner.mobile,
      pharmacy.address.city,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortSuspendedRows(rows, sortKey, direction = 'desc') {
  const copy = [...rows]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((left, right) => {
    if (sortKey === 'suspensionDate') {
      const leftDate = left.enrichment?.effectiveDate ?? left.pharmacy.suspension?.at
      const rightDate = right.enrichment?.effectiveDate ?? right.pharmacy.suspension?.at
      return (new Date(leftDate) - new Date(rightDate)) * factor
    }
    if (sortKey === 'name') {
      return left.pharmacy.pharmacy.name.localeCompare(right.pharmacy.pharmacy.name) * factor
    }
    return 0
  })
  return copy
}

export function paginateSuspendedRows(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return { page: safePage, pageCount, rows: rows.slice(start, start + pageSize) }
}

export function categoryLabel(value) {
  return SUSPENSION_REASON_CATEGORIES.find((item) => item.value === value)?.label ?? value
}

export function uniqueSuspendedCities(rows) {
  return [...new Set(rows.map(({ pharmacy }) => pharmacy.address.city))].sort()
}

export function uniqueSuspendedStates(rows) {
  return [...new Set(rows.map(({ pharmacy }) => pharmacy.address.state))].sort()
}
