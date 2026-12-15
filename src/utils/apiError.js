<<<<<<< HEAD
export function normalizeApiError(error) {
  if (error?.isNormalized) return error

  const status = error?.response?.status ?? 0
=======
const GENERIC_VALIDATION_MESSAGES = new Set([
  'validation failed',
  'validation error',
])

function humanizeFieldName(field) {
  if (!field || typeof field !== 'string') return ''
  const segment = field.includes('.') ? field.split('.').pop() : field
  const withSpaces = segment.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ')
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1)
}

export function formatApiErrorMessage({ message, errors } = {}, { limit = 5 } = {}) {
  const fieldErrors = Array.isArray(errors) ? errors.filter((row) => row?.message) : []
  if (fieldErrors.length === 0) {
    return message || 'Something went wrong. Please try again.'
  }

  const formatted = fieldErrors.slice(0, limit).map((row) => {
    const label = humanizeFieldName(row.field)
    const text = String(row.message)
    if (!label) return text
    if (text.toLowerCase().includes(label.toLowerCase())) return text
    return `${label}: ${text}`
  })

  const base = message || 'Validation failed'
  const isGeneric = GENERIC_VALIDATION_MESSAGES.has(String(base).trim().toLowerCase())
  if (isGeneric || fieldErrors.length > 0) {
    const suffix = fieldErrors.length > limit ? ` (+${fieldErrors.length - limit} more)` : ''
    return `${formatted.join(' · ')}${suffix}`
  }

  return base
}

export function mapApiFieldToFormField(apiField, pathMap = {}) {
  if (!apiField) return ''
  if (pathMap[apiField]) return pathMap[apiField]
  if (apiField.startsWith('body.')) return apiField.slice(5)
  return apiField
}

export function applyApiValidationErrors(setError, normalized, pathMap = {}) {
  if (typeof setError !== 'function') return
  for (const row of normalized?.errors ?? []) {
    const field = mapApiFieldToFormField(row.field, pathMap)
    if (!field || !row.message) continue
    setError(field, { type: 'server', message: row.message })
  }
}

export function normalizeApiError(error) {
  if (error?.isNormalized) return error

  const status = error?.response?.status ?? error?.status ?? 0
>>>>>>> origin/feature/frontend-integration
  const body = error?.response?.data

  let message = 'Something went wrong. Please try again.'
  if (typeof body?.message === 'string' && body.message) {
    message = body.message
<<<<<<< HEAD
  } else if (error?.code === 'ECONNABORTED') {
    message = 'The request timed out.'
  } else if (!error?.response) {
    message = 'The API could not be reached.'
  }

  return {
    isNormalized: true,
    status,
    message,
    errors: Array.isArray(body?.errors) ? body.errors : [],
    data: body?.data ?? null,
  }
}
=======
  } else if (typeof error?.message === 'string' && error.message && !error?.response) {
    message = error.message
  } else if (error?.code === 'ECONNABORTED') {
    message = 'The request timed out.'
  } else if (!error?.response && !error?.isNormalized) {
    message = 'The API could not be reached.'
  }

  const errors = Array.isArray(body?.errors)
    ? body.errors
    : Array.isArray(error?.errors)
      ? error.errors
      : []

  const normalized = {
    isNormalized: true,
    status,
    message,
    errors,
    data: body?.data ?? error?.data ?? null,
  }

  if (errors.length > 0) {
    normalized.message = formatApiErrorMessage(normalized)
  }

  return normalized
}
>>>>>>> origin/feature/frontend-integration
