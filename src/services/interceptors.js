<<<<<<< HEAD
import { endpoints } from './endpoints'
import { normalizeApiError } from '../utils/apiError'
=======
import { endpoints } from './endpoints.js'
import { normalizeApiError } from '../utils/apiError'
import { shouldAttemptTokenRefresh, shouldSkipAuthRefresh } from './authRefreshPolicy'
>>>>>>> origin/feature/frontend-integration

let readAccessToken = () => null
let handleUnauthorized = () => {}
let refreshPromise = null
<<<<<<< HEAD
=======
let queuedRequests = []

const drainRefreshQueue = (error) => {
  const pending = queuedRequests
  queuedRequests = []
  for (const entry of pending) {
    if (error) {
      entry.reject(error)
      continue
    }
    entry.config.__isRetry = true
    entry.resolve(entry.client.request(entry.config))
  }
}
>>>>>>> origin/feature/frontend-integration

export function registerAuthHandlers(handlers) {
  readAccessToken = handlers.readAccessToken ?? readAccessToken
  handleUnauthorized = handlers.handleUnauthorized ?? handleUnauthorized
}

<<<<<<< HEAD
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

=======
>>>>>>> origin/feature/frontend-integration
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

<<<<<<< HEAD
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
=======
      if (!shouldAttemptTokenRefresh(normalized.status, originalConfig)) {
        return Promise.reject(normalized)
      }

      if (originalConfig.__refreshRetried) {
        handleUnauthorized()
        return Promise.reject(normalized)
      }

      if (refreshPromise) {
        return new Promise((resolve, reject) => {
          queuedRequests.push({ resolve, reject, config: originalConfig, client })
        })
      }

      originalConfig.__refreshRetried = true

      refreshPromise = client
        .post(endpoints.auth.refresh, {}, { __isRetry: true })
        .then(() => {
          drainRefreshQueue(null)
        })
        .catch((refreshError) => {
          const refreshNormalized = normalizeApiError(refreshError)
          drainRefreshQueue(refreshNormalized)
          handleUnauthorized()
          throw refreshNormalized
        })
        .finally(() => {
          refreshPromise = null
        })

      try {
        await refreshPromise
        return client.request(originalConfig)
      } catch (refreshError) {
        return Promise.reject(refreshError)
      }
    },
  )
}
>>>>>>> origin/feature/frontend-integration
