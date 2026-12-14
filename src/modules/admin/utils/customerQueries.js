export function getTotalReservations(customer) {
  return customer.reservations?.length ?? 0
}

export function calculateCustomerKpis(customers, now = new Date()) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  return customers.reduce(
    (kpis, customer) => {
      kpis.total += 1
      if (customer.accountStatus === 'ACTIVE') kpis.active += 1
      if (customer.accountStatus === 'RESTRICTED') kpis.restricted += 1
      if (new Date(customer.registeredAt) >= monthStart) kpis.newThisMonth += 1
      return kpis
    },
    { total: 0, active: 0, restricted: 0, newThisMonth: 0 },
  )
}

export function resolveRegistrationDateRange(preset, customStart, customEnd, now = new Date()) {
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
  if (preset === 'last7') {
    start.setDate(start.getDate() - 6)
    return { start, end }
  }
  if (preset === 'last30') {
    start.setDate(start.getDate() - 29)
    return { start, end }
  }
  if (preset === 'thisMonth') {
    start.setDate(1)
    return { start, end }
  }
  return null
}

export function isWithinRange(isoDate, range) {
  if (!range || !isoDate) return true
  const time = new Date(isoDate).getTime()
  return time >= range.start.getTime() && time <= range.end.getTime()
}

export function filterCustomers(customers, filters, registrationRange) {
  const query = filters.search.trim().toLowerCase()
  return customers.filter((customer) => {
    if (filters.status && customer.accountStatus !== filters.status) return false
    if (filters.city && customer.city.toLowerCase() !== filters.city.toLowerCase()) return false
    if (filters.state && customer.state.toLowerCase() !== filters.state.toLowerCase()) return false
    if (!isWithinRange(customer.registeredAt, registrationRange)) return false

    if (!query) return true
    const haystack = [customer.fullName, customer.customerId, customer.email, customer.mobile]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortCustomers(customers, sortKey, direction = 'desc') {
  const copy = [...customers]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((left, right) => {
    if (sortKey === 'registeredAt') {
      return (new Date(left.registeredAt) - new Date(right.registeredAt)) * factor
    }
    if (sortKey === 'lastActivityAt') {
      return (new Date(left.lastActivityAt) - new Date(right.lastActivityAt)) * factor
    }
    if (sortKey === 'reservations') {
      return (getTotalReservations(left) - getTotalReservations(right)) * factor
    }
    if (sortKey === 'name') {
      return left.fullName.localeCompare(right.fullName) * factor
    }
    return 0
  })
  return copy
}

export function paginateCustomers(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return { page: safePage, pageCount, rows: rows.slice(start, start + pageSize), total: rows.length }
}

export function uniqueCustomerCities(customers) {
  return [...new Set(customers.map((customer) => customer.city))].sort()
}

export function uniqueCustomerStates(customers) {
  return [...new Set(customers.map((customer) => customer.state))].sort()
}
