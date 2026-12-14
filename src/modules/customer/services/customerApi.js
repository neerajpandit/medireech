import { api } from '../../../services/api'
import { endpoints } from '../../../services/endpoints'

const dataOf = (response) => response.data.data
const payloadOf = (response) => ({
  data: response.data.data,
  meta: response.data.meta ?? null,
  message: response.data.message,
})

/**
 * Public customer APIs — same contracts as the Flutter customer app.
 * No auth required; subject to public search rate limits on the backend.
 */
export const customerApi = {
  autocompleteMedicines(params, config) {
    return api.get(endpoints.public.medicinesAutocomplete, { params, ...config }).then(dataOf)
  },
  searchMedicines(params, config) {
    return api.get(endpoints.public.medicinesSearch, { params, ...config }).then(payloadOf)
  },
  getMedicine(medicineId, config) {
    return api.get(endpoints.public.medicine(medicineId), config).then(dataOf)
  },
  getMedicineAvailability(medicineId, params, config) {
    return api
      .get(endpoints.public.medicineAvailability(medicineId), { params, ...config })
      .then(payloadOf)
  },
  nearbyInventory(params, config) {
    return api.get(endpoints.public.inventoryNearby, { params, ...config }).then(payloadOf)
  },
  nearbyPharmacies(params, config) {
    return api.get(endpoints.public.pharmaciesNearby, { params, ...config }).then(payloadOf)
  },
  getPublicPharmacy(pharmacyId, config) {
    return api.get(endpoints.public.pharmacy(pharmacyId), config).then(dataOf)
  },
}