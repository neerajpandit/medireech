import { endpoints } from './endpoints.js'

export function shouldSkipAuthRefresh(config) {
  const url = config?.url || ''

  return (
    config?.__isRetry ||
    url.includes(endpoints.auth.refresh) ||
    url.includes(endpoints.auth.login) ||
    url.includes(endpoints.auth.logout) ||
    url.includes('/auth/customer/') ||
    url.includes(endpoints.pharmacy.register)
  )
}

export function shouldAttemptTokenRefresh(status, config) {
  if (status !== 401) return false
  if (!config) return false
  return !shouldSkipAuthRefresh(config)
}