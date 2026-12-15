export function formatPharmacyAddress(address) {
  if (!address) return ''
  return [address.addressLine, address.landmark, address.city, address.pincode].filter(Boolean).join(', ')
}

export function buildGoogleMapsDirectionsUrl({ address, latitude, longitude } = {}) {
  if (latitude != null && longitude != null && Number.isFinite(latitude) && Number.isFinite(longitude)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
  }
  const line = formatPharmacyAddress(address)
  if (!line) return null
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(line)}`
}

export function formatDistanceKm(value) {
  if (value == null || !Number.isFinite(value)) return null
  return `${value.toFixed(value < 10 ? 1 : 0)} km`
}

export function formatDiscountPercent(value) {
  if (value == null || !Number.isFinite(value) || value <= 0) return null
  return `${Math.round(value)}% off`
}