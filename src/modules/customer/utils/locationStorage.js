export const CUSTOMER_LOCATION_STORAGE_KEY = 'medireech.customer.location'

export function parseStoredCustomerLocation(raw) {
  if (!raw) return null
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    const latitude = Number(parsed.latitude)
    const longitude = Number(parsed.longitude)
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return null
    }
    return {
      latitude,
      longitude,
      label: typeof parsed.label === 'string' ? parsed.label : null,
      capturedAt: parsed.capturedAt ?? null,
    }
  } catch {
    return null
  }
}

export function serializeCustomerLocation(location) {
  return JSON.stringify({
    latitude: location.latitude,
    longitude: location.longitude,
    label: location.label ?? null,
    capturedAt: location.capturedAt ?? new Date().toISOString(),
  })
}