import { api } from './api'
import { endpoints } from './endpoints'

const dataOf = (response) => response.data.data
const payloadOf = (response) => ({
  data: response.data.data,
  meta: response.data.meta,
  message: response.data.message,
})

export const adminApi = {
  dashboardOverview() {
    return api.get(endpoints.admin.dashboardOverview).then(dataOf)
  },
  dashboardAnalytics(params) {
    return api.get(endpoints.admin.dashboardAnalytics, { params }).then(dataOf)
  },
  listPharmacyApplications(params) {
    return api.get(endpoints.admin.pharmacyApplications, { params }).then(payloadOf)
  },
  getPharmacyApplication(pharmacyId) {
    return api.get(endpoints.admin.pharmacyApplication(pharmacyId)).then(dataOf)
  },
  approvePharmacy(pharmacyId, body = {}) {
    return api.patch(endpoints.admin.pharmacyApprove(pharmacyId), body).then(dataOf)
  },
  rejectPharmacy(pharmacyId, body) {
    return api.patch(endpoints.admin.pharmacyReject(pharmacyId), body).then(dataOf)
  },
  requestPharmacyDocuments(pharmacyId, body) {
    return api.patch(endpoints.admin.pharmacyRequestDocuments(pharmacyId), body).then(dataOf)
  },
  suspendPharmacy(pharmacyId, body) {
    return api.patch(endpoints.admin.pharmacySuspend(pharmacyId), body).then(dataOf)
  },
  reactivatePharmacy(pharmacyId, body) {
    return api.patch(endpoints.admin.pharmacyReactivate(pharmacyId), body).then(dataOf)
  },
  flagPharmacy(pharmacyId, body) {
    return api.patch(endpoints.admin.pharmacyFlag(pharmacyId), body).then(dataOf)
  },
  listPharmacies(params) {
    return api.get(endpoints.admin.pharmacies, { params }).then(payloadOf)
  },
  getPharmacy(pharmacyId) {
    return api.get(endpoints.admin.pharmacy(pharmacyId)).then(dataOf)
  },
  listCustomers(params) {
    return api.get(endpoints.admin.customers, { params }).then(payloadOf)
  },
  getCustomer(customerId) {
    return api.get(endpoints.admin.customer(customerId)).then(dataOf)
  },
  blockCustomer(customerId, body) {
    return api.patch(endpoints.admin.customerBlock(customerId), body).then(dataOf)
  },
  unblockCustomer(customerId, body) {
    return api.patch(endpoints.admin.customerUnblock(customerId), body).then(dataOf)
  },
  listCustomerReservations(customerId, params) {
    return api.get(endpoints.admin.customerReservations(customerId), { params }).then(payloadOf)
  },
  listMedicines(params) {
    return api.get(endpoints.admin.adminMedicines, { params }).then(payloadOf)
  },
  getMedicine(medicineId) {
    return api.get(endpoints.admin.medicine(medicineId)).then(dataOf)
  },
  createMedicine(body) {
    return api.post(endpoints.admin.adminMedicines, body).then(dataOf)
  },
  updateMedicine(medicineId, body) {
    return api.patch(endpoints.admin.adminMedicine(medicineId), body).then(dataOf)
  },
  updateMedicineStatus(medicineId, body) {
    return api.patch(endpoints.admin.adminMedicineStatus(medicineId), body).then(dataOf)
  },
  deleteMedicine(medicineId) {
    return api.delete(endpoints.admin.adminMedicine(medicineId)).then(dataOf)
  },
  listReservations(params) {
    return api.get(endpoints.admin.reservations, { params }).then(payloadOf)
  },
  getReservation(reservationId) {
    return api.get(endpoints.admin.reservation(reservationId)).then(dataOf)
  },
  listSupportTickets(params) {
    return api.get(endpoints.admin.supportTickets, { params }).then(payloadOf)
  },
  getSupportTicket(ticketId) {
    return api.get(endpoints.admin.supportTicket(ticketId)).then(dataOf)
  },
  assignSupportTicket(ticketId, body) {
    return api.patch(endpoints.admin.supportTicketAssign(ticketId), body).then(dataOf)
  },
  updateSupportTicketStatus(ticketId, body) {
    return api.patch(endpoints.admin.supportTicketStatus(ticketId), body).then(dataOf)
  },
  updateSupportTicketPriority(ticketId, body) {
    return api.patch(endpoints.admin.supportTicketPriority(ticketId), body).then(dataOf)
  },
  addSupportTicketMessage(ticketId, body) {
    return api.post(endpoints.admin.supportTicketMessages(ticketId), body).then(dataOf)
  },
  addSupportTicketNote(ticketId, body) {
    return api.post(endpoints.admin.supportTicketNotes(ticketId), body).then(dataOf)
  },
  listOperationsAdmins(params) {
    return api.get(endpoints.admin.operationsAdmins, { params }).then(payloadOf)
  },
  getOperationsAdmin(adminId) {
    return api.get(endpoints.admin.operationsAdmin(adminId)).then(dataOf)
  },
  createOperationsAdmin(body) {
    return api.post(endpoints.admin.operationsAdmins, body).then(dataOf)
  },
  updateOperationsAdminStatus(adminId, body) {
    return api.patch(endpoints.admin.operationsAdminStatus(adminId), body).then(dataOf)
  },
  updateOperationsAdminPermissions(adminId, body) {
    return api.patch(endpoints.admin.operationsAdminPermissions(adminId), body).then(dataOf)
  },
  listAuditLogs(params) {
    return api.get(endpoints.admin.auditLogs, { params }).then(payloadOf)
  },
  getAuditLog(logId) {
    return api.get(endpoints.admin.auditLog(logId)).then(dataOf)
  },
  reservationReport(params) {
    return api.get(endpoints.admin.reportsReservations, { params }).then(dataOf)
  },
  paymentReport(params) {
    return api.get(endpoints.admin.reportsPayments, { params }).then(dataOf)
  },
  pharmacyReport(params) {
    return api.get(endpoints.admin.reportsPharmacies, { params }).then(dataOf)
  },
  customerReport(params) {
    return api.get(endpoints.admin.reportsCustomers, { params }).then(dataOf)
  },
  listServiceAreas(params) {
    return api.get(endpoints.admin.serviceAreas, { params }).then(payloadOf)
  },
  getServiceArea(areaId) {
    return api.get(endpoints.admin.serviceArea(areaId)).then(dataOf)
  },
  createServiceArea(body) {
    return api.post(endpoints.admin.serviceAreas, body).then(dataOf)
  },
  updateServiceArea(areaId, body) {
    return api.patch(endpoints.admin.serviceArea(areaId), body).then(dataOf)
  },
  listMedicineSuggestions(params) {
    return api.get(endpoints.admin.medicineSuggestions, { params }).then(payloadOf)
  },
  getMedicineSuggestion(suggestionId) {
    return api.get(endpoints.admin.medicineSuggestion(suggestionId)).then(dataOf)
  },
  reviewMedicineSuggestion(suggestionId, body) {
    return api.patch(endpoints.admin.medicineSuggestion(suggestionId), body).then(dataOf)
  },
  listPharmacyOwners(params) {
    return api.get(endpoints.admin.pharmacyOwners, { params }).then(payloadOf)
  },
  getPharmacyOwner(ownerId) {
    return api.get(endpoints.admin.pharmacyOwner(ownerId)).then(dataOf)
  },
  invitePharmacyOwner(body) {
    return api.post(endpoints.admin.pharmacyOwnerInvite, body).then(dataOf)
  },
  getPlatformSettings() {
    return api.get(endpoints.admin.platformSettings).then(dataOf)
  },
  updatePlatformSettings(body) {
    return api.patch(endpoints.admin.platformSettings, body).then(dataOf)
  },
  listNotifications(params) {
    return api.get(endpoints.admin.notifications, { params }).then(payloadOf)
  },
}
