import { getRemaining } from '../../../hooks/useCountdown'

export function filterReservations(reservations, { status, searchQuery, requestDate }) {
  const query = searchQuery.trim().toLowerCase()

  return reservations.filter((reservation) => {
    if (status && reservation.status !== status) return false

    if (query) {
      const matchesCode = reservation.code.toLowerCase().includes(query)
      const matchesCustomer = reservation.customer.name.toLowerCase().includes(query)
      if (!matchesCode && !matchesCustomer) return false
    }

    if (requestDate) {
      const requested = new Date(reservation.requestedAt).toISOString().slice(0, 10)
      if (requested !== requestDate) return false
    }

    return true
  })
}

export function sortReservations(reservations, status) {
  const copy = [...reservations]

  if (status === 'PENDING') {
    copy.sort((left, right) => new Date(left.expiresAt) - new Date(right.expiresAt))
    return copy
  }

  copy.sort((left, right) => new Date(right.requestedAt) - new Date(left.requestedAt))
  return copy
}

export function paginateRows(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return {
    page: safePage,
    pageCount,
    rows: rows.slice(start, start + pageSize),
  }
}

export function isReservationExpired(reservation, now = Date.now()) {
  if (reservation.status === 'EXPIRED') return true
  if (reservation.status !== 'PENDING') return false
  return getRemaining(reservation.expiresAt, now).expired
}

export function canTransitionReservation(reservation, action, now = Date.now()) {
  const expired = isReservationExpired(reservation, now)

  if (action === 'accept' || action === 'reject') {
    return reservation.status === 'PENDING' && !expired
  }
  if (action === 'ready') return reservation.status === 'CONFIRMED'
  if (action === 'collected') return reservation.status === 'READY_FOR_PICKUP'
  return false
}

export function applyMockTransition(reservation, action) {
  const at = new Date().toISOString()
  const entry = (status, note) => ({ status, at, note })

  if (action === 'ready') {
    return {
      ...reservation,
      status: 'READY_FOR_PICKUP',
      statusHistory: [
        ...reservation.statusHistory,
        entry('READY_FOR_PICKUP', 'Marked ready for pickup (mock UI)'),
      ],
    }
  }

  if (action === 'collected') {
    return {
      ...reservation,
      status: 'COLLECTED',
      statusHistory: [
        ...reservation.statusHistory,
        entry('COLLECTED', 'Marked collected (mock UI)'),
      ],
    }
  }

  return reservation
}
