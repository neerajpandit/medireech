import { endpoints } from './endpoints.js'
import { normalizeApiError } from '../utils/apiError'
import { shouldAttemptTokenRefresh, shouldSkipAuthRefresh } from './authRefreshPolicy'

let readAccessToken = () => null
let handleUnauthorized = () => {}
let refreshPromise = null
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

export function registerAuthHandlers(handlers) {
  readAccessToken = handlers.readAccessToken ?? readAccessToken
  handleUnauthorized = handlers.handleUnauthorized ?? handleUnauthorized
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
