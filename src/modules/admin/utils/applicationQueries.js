import { APPLICATION_STATUS } from '../../../constants/pharmacyApplications'

export function resolveApplicationDateRange(preset, customStart, customEnd, now = new Date()) {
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
  if (preset === 'today') return { start, end }
  if (preset === 'last7') {
    start.setDate(start.getDate() - 6)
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

export function getMandatoryDocuments(application) {
  return application.documents.filter((doc) => doc.mandatory)
}

export function getDocumentCompletion(application) {
  const mandatory = getMandatoryDocuments(application)
  const uploaded = mandatory.filter((doc) => doc.status !== 'NOT_UPLOADED')
  return {
    uploaded: uploaded.length,
    total: mandatory.length,
    complete: uploaded.length === mandatory.length,
  }
}

export function calculateApplicationKpis(applications) {
  return applications.reduce(
    (kpis, app) => {
      kpis.total += 1
      if (app.status === 'PENDING') kpis.pending += 1
      if (app.status === 'ACTION_REQUIRED') kpis.actionRequired += 1
      if (app.status === 'ACTIVE') kpis.approved += 1
      if (app.status === 'REJECTED') kpis.rejected += 1
      return kpis
    },
    { total: 0, pending: 0, actionRequired: 0, approved: 0, rejected: 0 },
  )
}

export function filterApplications(applications, filters, dateRange) {
  const query = filters.search.trim().toLowerCase()
  return applications.filter((app) => {
    if (filters.status && app.status !== filters.status) return false
    if (filters.city && app.address.city.toLowerCase() !== filters.city.toLowerCase()) return false
    if (filters.state && app.address.state.toLowerCase() !== filters.state.toLowerCase()) return false
    if (!isWithinRange(app.submittedAt, dateRange)) return false

    const completion = getDocumentCompletion(app)
    if (filters.docCompletion === 'complete' && !completion.complete) return false
    if (filters.docCompletion === 'incomplete' && completion.complete) return false

    if (!query) return true
    const haystack = [
      app.pharmacy.name,
      app.registrationId,
      app.owner.fullName,
      app.address.city,
      app.owner.email,
      app.pharmacy.email,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortApplications(applications, sortKey, direction = 'desc') {
  const copy = [...applications]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((left, right) => {
    if (sortKey === 'submittedAt') {
      return (new Date(left.submittedAt) - new Date(right.submittedAt)) * factor
    }
    if (sortKey === 'name') {
      return left.pharmacy.name.localeCompare(right.pharmacy.name) * factor
    }
    return 0
  })
  return copy
}

export function paginateApplications(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return { page: safePage, pageCount, rows: rows.slice(start, start + pageSize) }
}

export function formatApplicationStatus(status) {
  return APPLICATION_STATUS[status]?.label ?? status
}

export function uniqueCities(applications) {
  return [...new Set(applications.map((app) => app.address.city))].sort()
}

export function uniqueStates(applications) {
  return [...new Set(applications.map((app) => app.address.state))].sort()
}
