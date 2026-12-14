import { APPLICATION_STATUS } from '../../../constants/pharmacyApplications'
import { SERVICE_AREA_STATUS } from '../../../constants/serviceAreas'
import { calculateApplicationKpis } from './applicationQueries'
import { calculateApprovedPharmacyKpis } from './approvedPharmacyQueries'
import { calculateCustomerKpis } from './customerQueries'
import { calculateMedicineKpis } from './medicineQueries'
import { calculatePlatformKpis, filterByDateRange } from './platformReservationQueries'
import { calculateSupportKpis } from './supportTicketQueries'

export function buildAdminPlatformSnapshot({
  applications,
  pharmacies,
  customers,
  reservations,
  investigations,
  tickets,
  medicines,
  suggestions,
  serviceAreas,
  auditLogs,
  dateRange,
}) {
  const applicationKpis = calculateApplicationKpis(applications)
  const approvedKpis = calculateApprovedPharmacyKpis(pharmacies)
  const suspendedCount = pharmacies.filter((row) => row.suspensionStatus === 'SUSPENDED').length
  const customerKpis = calculateCustomerKpis(customers)
  const reservationKpis = calculatePlatformKpis(reservations, investigations, null)
  const reservationKpisInRange = calculatePlatformKpis(reservations, investigations, dateRange)
  const supportKpis = calculateSupportKpis(tickets, null)
  const supportKpisInRange = calculateSupportKpis(tickets, dateRange)
  const medicineKpis = calculateMedicineKpis(medicines, suggestions)
  const serviceAreaKpis = {
    total: serviceAreas.length,
    active: serviceAreas.filter((area) => area.status === SERVICE_AREA_STATUS.ACTIVE).length,
    inactive: serviceAreas.filter((area) => area.status !== SERVICE_AREA_STATUS.ACTIVE).length,
  }

  const applicationStatusPie = Object.keys(APPLICATION_STATUS).map((status) => ({
    name: APPLICATION_STATUS[status]?.label ?? status,
    value: applications.filter((app) => app.status === status).length,
  })).filter((row) => row.value > 0)

  const recentApplications = [...applications]
    .sort((left, right) => new Date(right.submittedAt) - new Date(left.submittedAt))
    .slice(0, 5)

  const recentlyApprovedPharmacies = [...pharmacies]
    .filter((row) => row.approvedAt)
    .sort((left, right) => new Date(right.approvedAt) - new Date(left.approvedAt))
    .slice(0, 5)

  const recentlyUpdatedTickets = [...tickets]
    .sort((left, right) => new Date(right.updatedAt ?? right.createdAt) - new Date(left.updatedAt ?? left.createdAt))
    .slice(0, 5)

  const recentlyUpdatedAreas = [...serviceAreas]
    .sort((left, right) => new Date(right.updatedAt ?? right.createdAt) - new Date(left.updatedAt ?? left.createdAt))
    .slice(0, 5)

  const recentMedicines = [...medicines]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 5)

  const recentAudit = [...auditLogs]
    .sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp))
    .slice(0, 8)
    .map((entry) => ({
      id: entry.id,
      at: entry.timestamp,
      text: `${entry.action} · ${entry.targetEntity} ${entry.targetId}`,
      actor: entry.actorName,
    }))

  const reservationTrend = buildAdminReservationTrend(reservations, dateRange)

  const highPriorityTickets = tickets.filter((ticket) => ['HIGH', 'CRITICAL'].includes(ticket.priority)).length

  return {
    applicationKpis,
    approvedKpis,
    suspendedCount,
    customerKpis,
    reservationKpis,
    reservationKpisInRange,
    supportKpis,
    supportKpisInRange,
    medicineKpis,
    serviceAreaKpis,
    applicationStatusPie,
    recentApplications,
    recentlyApprovedPharmacies,
    recentlyUpdatedTickets,
    recentlyUpdatedAreas,
    recentMedicines,
    recentAudit,
    reservationTrend,
    highPriorityTickets,
  }
}

export function buildAdminReservationTrend(reservations, range) {
  const scoped = filterByDateRange(
    reservations.map((row) => ({ ...row, createdAt: row.createdAt ?? row.requestedAt })),
    range,
    'createdAt',
  )
  const buckets = {}
  for (const row of scoped) {
    const label = new Date(row.createdAt ?? row.requestedAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })
    buckets[label] = (buckets[label] ?? 0) + 1
  }
  return Object.entries(buckets).map(([day, reservationsCount]) => ({
    day,
    reservations: reservationsCount,
  }))
}
