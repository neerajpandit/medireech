import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { adminApi } from '../../../services/adminApi'
import { mapApplicationFromApi } from '../utils/adminMappers'

const ApplicationsContext = createContext(null)

function upsertApplication(list, application) {
  const exists = list.some((row) => row.id === application.id)
  if (!exists) return [application, ...list]
  return list.map((row) => (row.id === application.id ? application : row))
}

export function ApplicationsProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [applications, setApplications] = useState([])

  const loadApplications = useCallback(async () => {
    const result = await adminApi.listPharmacyApplications({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
    return (result.data.applications || []).map(mapApplicationFromApi)
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    loadApplications()
      .then((data) => {
        setApplications(data)
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load applications.' })
      })
  }, [loadState.status, loadApplications])

  const refresh = useCallback(async () => {
    const data = await loadApplications()
    setApplications(data)
    setLoadState({ status: 'success', error: null })
    return data
  }, [loadApplications])

  const getApplicationById = useCallback(
    (applicationId) => applications.find((app) => app.id === applicationId) ?? null,
    [applications],
  )

  const ensureApplication = useCallback(
    async (applicationId) => {
      const existing = applications.find((app) => app.id === applicationId)
      if (existing) return existing
      const result = await adminApi.getPharmacyApplication(applicationId)
      const mapped = mapApplicationFromApi(result.application)
      setApplications((current) => upsertApplication(current, mapped))
      return mapped
    },
    [applications],
  )

  const markDocumentVerified = useCallback(() => {
    toast.message('Document-level verify is not on the API yet. Approve the application after required files exist.')
  }, [])

  const requestDocumentReplacement = useCallback(async (applicationId, _documentId, reason, instructions) => {
    const result = await adminApi.requestPharmacyDocuments(applicationId, {
      reason,
      requiredDocuments: [instructions || 'Updated verification document'],
    })
    const mapped = mapApplicationFromApi(result.application)
    setApplications((current) => upsertApplication(current, mapped))
    toast.success('Document replacement requested')
  }, [])

  const rejectDocument = useCallback(() => {
    toast.message('Document-level reject is not on the API yet. Use Request documents or Reject application.')
  }, [])

  const approveApplication = useCallback(async (applicationId, _adminName, note) => {
    const result = await adminApi.approvePharmacy(applicationId, note ? { note } : {})
    const mapped = mapApplicationFromApi(result.application)
    setApplications((current) => upsertApplication(current, mapped))
    toast.success('Application approved')
  }, [])

  const rejectApplication = useCallback(async (applicationId, category, detail) => {
    const reason = [category, detail].filter(Boolean).join(' — ')
    const result = await adminApi.rejectPharmacy(applicationId, { reason })
    const mapped = mapApplicationFromApi(result.application)
    setApplications((current) => upsertApplication(current, mapped))
    toast.success('Application rejected')
  }, [])

  const value = useMemo(
    () => ({
      loadState,
      applications,
      ensureLoaded,
      refresh,
      getApplicationById,
      ensureApplication,
      markDocumentVerified,
      requestDocumentReplacement,
      rejectDocument,
      approveApplication,
      rejectApplication,
    }),
    [
      loadState,
      applications,
      ensureLoaded,
      refresh,
      getApplicationById,
      ensureApplication,
      markDocumentVerified,
      requestDocumentReplacement,
      rejectDocument,
      approveApplication,
      rejectApplication,
    ],
  )

  return <ApplicationsContext.Provider value={value}>{children}</ApplicationsContext.Provider>
}

export function useApplications() {
  const context = useContext(ApplicationsContext)
  if (!context) throw new Error('useApplications must be used within ApplicationsProvider')
  return context
}
