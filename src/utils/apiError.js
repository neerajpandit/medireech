export function normalizeApiError(error) {
  if (error?.isNormalized) return error

  const status = error?.response?.status ?? 0
  const body = error?.response?.data

  let message = 'Something went wrong. Please try again.'
  if (typeof body?.message === 'string' && body.message) {
    message = body.message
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
