const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

export const env = {
  apiBaseUrl: configuredBaseUrl || '/api/v1',
}
