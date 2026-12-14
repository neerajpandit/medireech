import { PHARMACY_ID_GREENLEAF } from '../../../constants/pharmacySettings'
import { initialInventoryBatches, initialInventoryMedicines } from '../../pharmacy/data/inventory.mock'
import { mockReservations } from '../../pharmacy/data/reservations.mock'

const RECENT_APPROVAL_DAYS = 30

const ACTIVE_RESERVATION_STATUSES = new Set(['PENDING', 'CONFIRMED', 'READY_FOR_PICKUP'])

export function resolveApprovalDateRange(preset, customStart, customEnd, now = new Date()) {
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
  if (preset === 'last90') {
    start.setDate(start.getDate() - 89)
    return { start, end }
  }
  return null
}

export function isWithinRange(isoDate, range) {
  if (!range || !isoDate) return true
  const time = new Date(isoDate).getTime()
  return time >= range.start.getTime() && time <= range.end.getTime()
}

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function parseTimeToMinutes(value) {
  if (!value) return null
  const [hours, minutes] = value.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null
  return hours * 60 + minutes
}

export function getOperatingStatusNow(operatingHours, now = new Date()) {
  if (!operatingHours) return { status: 'SCHEDULE_ONLY', open: null }
  const dayKey = DAY_KEYS[now.getDay()]
  const schedule = operatingHours[dayKey]
  if (!schedule?.open) return { status: 'CLOSED', open: false }
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const opens = parseTimeToMinutes(schedule.opensAt)
  const closes = parseTimeToMinutes(schedule.closesAt)
  if (opens == null || closes == null) return { status: 'SCHEDULE_ONLY', open: null }
  const open = currentMinutes >= opens && currentMinutes <= closes
  return { status: open ? 'OPEN' : 'CLOSED', open }
}

export function isOrdinaryActiveAccount(pharmacy) {
  return (
    pharmacy.accountStatus === 'ACTIVE' &&
    pharmacy.suspensionStatus !== 'SUSPENDED' &&
    pharmacy.verificationStatus !== 'SUSPENDED'
  )
}

export function calculateApprovedPharmacyKpis(pharmacies, now = new Date()) {
  const recentCutoff = new Date(now)
  recentCutoff.setDate(recentCutoff.getDate() - RECENT_APPROVAL_DAYS)

  return pharmacies.reduce(
    (kpis, pharmacy) => {
      kpis.totalApproved += 1
      if (isOrdinaryActiveAccount(pharmacy)) kpis.activeAccounts += 1
      if (pharmacy.accountStatus === 'INACTIVE' && pharmacy.suspensionStatus !== 'SUSPENDED') {
        kpis.inactiveAccounts += 1
      }
      if (pharmacy.ownerSetupStatus === 'PENDING') kpis.pendingOwnerSetup += 1
      if (new Date(pharmacy.approvedAt) >= recentCutoff) kpis.recentlyApproved += 1
      return kpis
    },
    { totalApproved: 0, activeAccounts: 0, inactiveAccounts: 0, pendingOwnerSetup: 0, recentlyApproved: 0 },
  )
}

export function filterApprovedPharmacies(pharmacies, filters, approvalRange, now = new Date()) {
  const query = filters.search.trim().toLowerCase()

  return pharmacies.filter((pharmacy) => {
    if (filters.accountFilter === 'active' && !isOrdinaryActiveAccount(pharmacy)) return false
    if (filters.accountFilter === 'inactive') {
      const inactive =
        pharmacy.accountStatus === 'INACTIVE' && pharmacy.suspensionStatus !== 'SUSPENDED'
      if (!inactive) return false
    }
    if (filters.operatingFilter === 'open') {
      const { open } = getOperatingStatusNow(pharmacy.operatingHours, now)
      if (open !== true) return false
    }
    if (filters.operatingFilter === 'closed') {
      const { open } = getOperatingStatusNow(pharmacy.operatingHours, now)
      if (open !== false) return false
    }
    if (filters.city && pharmacy.address.city.toLowerCase() !== filters.city.toLowerCase()) return false
    if (filters.state && pharmacy.address.state.toLowerCase() !== filters.state.toLowerCase()) return false
    if (!isWithinRange(pharmacy.approvedAt, approvalRange)) return false

    if (!query) return true
    const haystack = [
      pharmacy.pharmacy.name,
      pharmacy.registrationId,
      pharmacy.owner.fullName,
      pharmacy.owner.email,
      pharmacy.owner.mobile,
      pharmacy.pharmacy.email,
      pharmacy.address.city,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
}

export function sortApprovedPharmacies(pharmacies, sortKey, direction = 'desc') {
  const copy = [...pharmacies]
  const factor = direction === 'asc' ? 1 : -1
  copy.sort((left, right) => {
    if (sortKey === 'approvedAt') {
      return (new Date(left.approvedAt) - new Date(right.approvedAt)) * factor
    }
    if (sortKey === 'name') {
      return left.pharmacy.name.localeCompare(right.pharmacy.name) * factor
    }
    return 0
  })
  return copy
}

export function paginateApprovedPharmacies(rows, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), pageCount)
  const start = (safePage - 1) * pageSize
  return { page: safePage, pageCount, rows: rows.slice(start, start + pageSize) }
}

export function uniquePharmacyCities(pharmacies) {
  return [...new Set(pharmacies.map((pharmacy) => pharmacy.address.city))].sort()
}

export function uniquePharmacyStates(pharmacies) {
  return [...new Set(pharmacies.map((pharmacy) => pharmacy.address.state))].sort()
}

export function resolveOperationalSummary(pharmacy) {
  if (pharmacy.operationalSummary) return pharmacy.operationalSummary
  if (pharmacy.id !== PHARMACY_ID_GREENLEAF) {
    return { medicineCount: 0, batchCount: 0, activeReservations: 0, pendingReservations: 0 }
  }
  const pendingReservations = mockReservations.filter((row) => row.status === 'PENDING').length
  const activeReservations = mockReservations.filter((row) => ACTIVE_RESERVATION_STATUSES.has(row.status)).length
  return {
    medicineCount: initialInventoryMedicines.length,
    batchCount: initialInventoryBatches.length,
    activeReservations,
    pendingReservations,
  }
}

export function formatOperatingHoursDay(label, schedule) {
  if (!schedule?.open) return `${label}: Closed`
  return `${label}: ${schedule.opensAt} – ${schedule.closesAt}`
}
