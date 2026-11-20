import { endpoints } from './endpoints'
import { normalizeApiError } from '../utils/apiError'

let readAccessToken = () => null
let handleUnauthorized = () => {}
let refreshPromise = null

export function registerAuthHandlers(handlers) {
  readAccessToken = handlers.readAccessToken ?? readAccessToken
  handleUnauthorized = handlers.handleUnauthorized ?? handleUnauthorized
}

function shouldSkipRefresh(config) {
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

export function attachInterceptors(client) {
  client.interceptors.request.use((config) => {
    const token = readAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const normalized = normalizeApiError(error)
      const originalConfig = error?.config

      if (normalized.status !== 401 || !originalConfig || shouldSkipRefresh(originalConfig)) {
        if (normalized.status === 401) handleUnauthorized()
        return Promise.reject(normalized)
      }

      try {
        if (!refreshPromise) {
          refreshPromise = client
            .post(endpoints.auth.refresh, {}, { __isRetry: true })
            .finally(() => {
              refreshPromise = null
            })
        }

        await refreshPromise
        originalConfig.__isRetry = true
        return client.request(originalConfig)
      } catch {
        handleUnauthorized()
        return Promise.reject(normalized)
      }
    },
  )
}
