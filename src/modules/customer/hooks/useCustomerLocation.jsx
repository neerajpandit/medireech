import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  CUSTOMER_LOCATION_STORAGE_KEY,
  parseStoredCustomerLocation,
  serializeCustomerLocation,
} from '../utils/locationStorage'

const CustomerLocationContext = createContext(null)

function readStoredLocation() {
  try {
    return parseStoredCustomerLocation(sessionStorage.getItem(CUSTOMER_LOCATION_STORAGE_KEY))
  } catch {
    return null
  }
}

function persistLocation(location) {
  if (!location) {
    sessionStorage.removeItem(CUSTOMER_LOCATION_STORAGE_KEY)
    return
  }
  sessionStorage.setItem(CUSTOMER_LOCATION_STORAGE_KEY, serializeCustomerLocation(location))
}

export function CustomerLocationProvider({ children }) {
  const [location, setLocationState] = useState(() => readStoredLocation())
  const [permission, setPermission] = useState(() =>
    location ? 'granted' : 'idle',
  )
  const [error, setError] = useState(null)

  const setLocation = useCallback((next) => {
    setLocationState(next)
    persistLocation(next)
    if (next) {
      setPermission('granted')
      setError(null)
    }
  }, [])

  const clearLocation = useCallback(() => {
    setLocationState(null)
    persistLocation(null)
    setPermission('idle')
    setError(null)
  }, [])

  const requestDeviceLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setPermission('denied')
      setError('Location is not supported in this browser.')
      return Promise.resolve(null)
    }

    setPermission('prompting')
    setError(null)

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            label: 'Current location',
            capturedAt: new Date().toISOString(),
          }
          setLocation(next)
          resolve(next)
        },
        (geoError) => {
          const denied = geoError.code === geoError.PERMISSION_DENIED
          setPermission(denied ? 'denied' : 'idle')
          setError(
            denied
              ? 'Location access was denied. You can still browse medicines and set location later.'
              : 'We could not read your location. Try again when you are ready.',
          )
          resolve(null)
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 300_000 },
      )
    })
  }, [setLocation])

  const value = useMemo(
    () => ({
      location,
      permission,
      error,
      setLocation,
      clearLocation,
      requestDeviceLocation,
      hasCoordinates: Boolean(location),
    }),
    [location, permission, error, setLocation, clearLocation, requestDeviceLocation],
  )

  return <CustomerLocationContext.Provider value={value}>{children}</CustomerLocationContext.Provider>
}

export function useCustomerLocation() {
  const context = useContext(CustomerLocationContext)
  if (!context) {
    throw new Error('useCustomerLocation must be used within CustomerLocationProvider')
  }
  return context
}