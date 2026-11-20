import { api } from './api'
import { endpoints } from './endpoints'

const dataOf = (response) => response.data.data
const payloadOf = (response) => ({
  data: response.data.data,
  meta: response.data.meta,
  message: response.data.message,
})

export const pharmacyApi = {
  register(payload) {
    return api.post(endpoints.pharmacy.register, payload).then(dataOf)
  },
  getMyProfile() {
    return api.get(endpoints.pharmacy.myProfile).then(dataOf)
  },
  updateMyProfile(body) {
    return api.patch(endpoints.pharmacy.myProfile, body).then(dataOf)
  },
  getMyApplication() {
    return api.get(endpoints.pharmacy.myApplication).then(dataOf)
  },

  listCatalogue(params) {
    return api.get(endpoints.pharmacy.catalogue, { params }).then(payloadOf)
  },
  getCatalogueMedicine(medicineId) {
    return api.get(endpoints.pharmacy.catalogueItem(medicineId)).then(dataOf)
  },

  listInventory(params) {
    return api.get(endpoints.pharmacy.inventory, { params }).then(payloadOf)
  },
  getInventory(inventoryId) {
    return api.get(endpoints.pharmacy.inventoryItem(inventoryId)).then(dataOf)
  },
  createInventory(body) {
    return api.post(endpoints.pharmacy.createInventory, body).then(dataOf)
  },
  updateBatch(inventoryId, batchId, body) {
    return api.patch(endpoints.pharmacy.inventoryBatch(inventoryId, batchId), body).then(dataOf)
  },
  adjustStock(inventoryId, batchId, body) {
    return api.patch(endpoints.pharmacy.inventoryAdjust(inventoryId, batchId), body).then(dataOf)
  },
  updateInventoryStatus(inventoryId, body) {
    return api.patch(endpoints.pharmacy.inventoryStatus(inventoryId), body).then(dataOf)
  },
  listStockMovements(params) {
    return api.get(endpoints.pharmacy.stockMovements, { params }).then(payloadOf)
  },

  listReservations(params) {
    return api.get(endpoints.pharmacy.reservations, { params }).then(payloadOf)
  },
  getReservation(reservationId) {
    return api.get(endpoints.pharmacy.reservation(reservationId)).then(dataOf)
  },
  acceptReservation(reservationId, body = {}) {
    return api.patch(endpoints.pharmacy.reservationAccept(reservationId), body).then(dataOf)
  },
  rejectReservation(reservationId, body) {
    return api.patch(endpoints.pharmacy.reservationReject(reservationId), body).then(dataOf)
  },
  markReservationReady(reservationId) {
    return api.patch(endpoints.pharmacy.reservationReady(reservationId)).then(dataOf)
  },
  collectReservation(reservationId, body) {
    return api.patch(endpoints.pharmacy.reservationCollect(reservationId), body).then(dataOf)
  },

  listNotifications(params) {
    return api.get(endpoints.pharmacy.notifications, { params }).then(payloadOf)
  },
  markNotificationRead(notificationId) {
    return api.patch(endpoints.pharmacy.notificationRead(notificationId)).then(dataOf)
  },
  markAllNotificationsRead() {
    return api.patch(endpoints.pharmacy.notificationsReadAll).then(dataOf)
  },
  getNotificationPreferences() {
    return api.get(endpoints.pharmacy.notificationPreferences).then(dataOf)
  },
  updateNotificationPreferences(body) {
    return api.patch(endpoints.pharmacy.notificationPreferences, body).then(dataOf)
  },

  listStaff(params) {
    return api.get(endpoints.pharmacy.staff, { params }).then(payloadOf)
  },
  inviteStaff(body) {
    return api.post(endpoints.pharmacy.staff, body).then(dataOf)
  },
  updateStaff(staffId, body) {
    return api.patch(endpoints.pharmacy.staffMember(staffId), body).then(dataOf)
  },

  listSuggestions(params) {
    return api.get(endpoints.pharmacy.suggestions, { params }).then(payloadOf)
  },
  createSuggestion(body) {
    return api.post(endpoints.pharmacy.suggestions, body).then(dataOf)
  },
  getSuggestion(suggestionId) {
    return api.get(endpoints.pharmacy.suggestion(suggestionId)).then(dataOf)
  },
}
