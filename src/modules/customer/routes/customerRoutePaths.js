export const customerRoutePaths = {
  home: '/',
  medicines: '/medicines',
  medicineDetail: (medicineId) => `/medicines/${medicineId}`,
  cart: '/cart',
  pharmacies: '/pharmacies',
  pharmacyDetail: (pharmacyId) => `/pharmacies/${pharmacyId}`,
  howItWorks: '/how-it-works',
  about: '/about',
  getApp: '/get-app',
  privacy: '/privacy',
  terms: '/terms',
  contact: '/contact',
}

export function medicinesSearchUrl(query, extraParams = {}) {
  const params = new URLSearchParams()
  const trimmed = String(query || '').trim()
  if (trimmed.length >= 2) {
    params.set('q', trimmed)
  }
  Object.entries(extraParams).forEach(([key, value]) => {
    if (value != null && value !== '') {
      params.set(key, String(value))
    }
  })
  const queryString = params.toString()
  return queryString ? `${customerRoutePaths.medicines}?${queryString}` : customerRoutePaths.medicines
}