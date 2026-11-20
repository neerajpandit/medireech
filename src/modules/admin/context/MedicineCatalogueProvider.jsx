import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { MEDICINE_CATEGORIES } from '../../../constants/medicineCategories'
import { adminApi } from '../../../services/adminApi'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { mapMedicineFromApi, mapSuggestionFromApi, medicinePayloadToApi } from '../utils/adminMappers'
import { catalogueInventoryReferenceCounts } from '../data/medicines.mock'
import { findPossibleDuplicateMedicines } from '../utils/medicineDuplicate'
import { isTerminalSuggestionStatus } from '../utils/medicineSuggestionQueries'

const MedicineCatalogueContext = createContext(null)

async function loadMedicines() {
  try {
    const result = await adminApi.listMedicines({ includeInactive: true, limit: 100 })
    return (result.data.medicines || []).map(mapMedicineFromApi)
  } catch {
    try {
      const result = await pharmacyApi.listCatalogue({ limit: 100 })
      return (result.data.medicines || []).map(mapMedicineFromApi)
    } catch {
      return []
    }
  }
}

async function loadSuggestions() {
  try {
    const result = await adminApi.listMedicineSuggestions({ limit: 100 })
    return (result.data.suggestions || []).map(mapSuggestionFromApi)
  } catch {
    try {
      const result = await pharmacyApi.listSuggestions({ limit: 100 })
      return (result.data.suggestions || []).map(mapSuggestionFromApi)
    } catch {
      return []
    }
  }
}

async function loadCatalogue() {
  const [medicines, suggestions] = await Promise.all([loadMedicines(), loadSuggestions()])
  return { medicines, suggestions }
}

function historyEntry(type, summary, actor, actorType = 'admin', message) {
  return {
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
    type,
    actorType,
    actor,
    summary,
    message,
  }
}

export function MedicineCatalogueProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [medicines, setMedicines] = useState([])
  const [suggestions, setSuggestions] = useState([])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadCatalogue()
      .then(({ medicines: medicineRows, suggestions: suggestionRows }) => {
        setMedicines(medicineRows)
        setSuggestions(suggestionRows)
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load medicine catalogue.' })
      })
  }, [loadState.status])

  const retryLoad = useCallback(() => {
    setLoadState({ status: 'loading', error: null })
    loadCatalogue()
      .then(({ medicines: medicineRows, suggestions: suggestionRows }) => {
        setMedicines(medicineRows)
        setSuggestions(suggestionRows)
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load medicine catalogue.' })
      })
  }, [])

  const getMedicineById = useCallback(
    (medicineId) => medicines.find((row) => row.id === medicineId) ?? null,
    [medicines],
  )

  const getSuggestionById = useCallback(
    (suggestionId) => suggestions.find((row) => row.id === suggestionId) ?? null,
    [suggestions],
  )

  const getInventoryReferenceCount = useCallback((medicineId) => catalogueInventoryReferenceCounts[medicineId] ?? 0, [])

  const findDuplicates = useCallback(
    (candidate, excludeId = null) => findPossibleDuplicateMedicines(medicines, candidate, excludeId),
    [medicines],
  )

  const createMedicine = useCallback(async (payload, adminName) => {
    try {
      const result = await adminApi.createMedicine(medicinePayloadToApi(payload))
      const record = {
        ...mapMedicineFromApi(result.medicine),
        ...payload,
        id: String(result.medicine.id),
        activityHistory: [historyEntry('created', 'Official catalogue medicine created.', adminName, 'admin')],
      }
      setMedicines((current) => [...current, record])
      toast.success('Medicine saved to catalogue')
      return { ok: true, medicine: record }
    } catch (error) {
      toast.error(error.message ?? 'Unable to save medicine')
      return { ok: false }
    }
  }, [])

  const updateMedicine = useCallback(async (medicineId, payload, adminName) => {
    try {
      await adminApi.updateMedicine(medicineId, medicinePayloadToApi(payload))
      setMedicines((current) =>
        current.map((medicine) => {
          if (medicine.id !== medicineId) return medicine
          return {
            ...medicine,
            ...payload,
            id: medicine.id,
            updatedAt: new Date().toISOString(),
            activityHistory: [
              historyEntry('updated', 'Catalogue medicine details updated.', adminName, 'admin'),
              ...(medicine.activityHistory ?? []),
            ],
          }
        }),
      )
      toast.success('Medicine updated')
      return { ok: true }
    } catch (error) {
      toast.error(error.message ?? 'Unable to update medicine')
      return { ok: false }
    }
  }, [])

  const setCatalogueStatus = useCallback(async (medicineId, nextStatus, adminName) => {
    try {
      await adminApi.updateMedicineStatus(medicineId, { isActive: nextStatus === 'ACTIVE' })
      setMedicines((current) =>
        current.map((medicine) => {
          if (medicine.id !== medicineId) return medicine
          return {
            ...medicine,
            catalogueStatus: nextStatus,
            isActive: nextStatus === 'ACTIVE',
            status: nextStatus,
            updatedAt: new Date().toISOString(),
            activityHistory: [
              historyEntry('status_change', `Catalogue status set to ${nextStatus}.`, adminName, 'admin'),
              ...(medicine.activityHistory ?? []),
            ],
          }
        }),
      )
      toast.success(`Medicine marked ${nextStatus.toLowerCase()}`, {
        description: 'Existing inventory references are preserved.',
      })
      return { ok: true }
    } catch (error) {
      toast.error(error.message ?? 'Unable to update medicine status')
      return { ok: false }
    }
  }, [])

  const submitSuggestion = useCallback(
    async ({ pharmacyId, pharmacyName, submittedBy, payload }) => {
      try {
        const strength = payload.compositions?.[0]
          ? `${payload.compositions[0].strength}${payload.compositions[0].unit || ''}`
          : payload.strength
        const result = await pharmacyApi.createSuggestion({
          name: payload.medicineName || payload.name,
          genericName: payload.genericName,
          strength,
          dosageForm: payload.dosageForm,
          manufacturer: payload.manufacturer,
          notes: payload.additionalNotes,
        })
        const record = {
          ...mapSuggestionFromApi(result.suggestion),
          pharmacyId,
          pharmacyName,
          submittedBy,
          ...payload,
          reviewHistory: [
            historyEntry('submitted', 'Suggestion submitted for catalogue review.', submittedBy, 'pharmacy'),
          ],
        }
        setSuggestions((current) => [record, ...current])
        toast.success('Suggestion submitted')
        return { ok: true, suggestionId: record.id }
      } catch (error) {
        toast.error(error.message ?? 'Unable to submit suggestion')
        return { ok: false }
      }
    },
    [],
  )

  const updateSuggestionRecord = useCallback((suggestionId, updater) => {
    setSuggestions((current) => current.map((row) => (row.id === suggestionId ? updater(row) : row)))
  }, [])

  const markSuggestionUnderReview = useCallback((suggestionId, adminName) => {
    const suggestion = suggestions.find((row) => row.id === suggestionId)
    if (!suggestion || isTerminalSuggestionStatus(suggestion.status)) return { ok: false }
    updateSuggestionRecord(suggestionId, (row) => ({
      ...row,
      status: 'UNDER_REVIEW',
      updatedAt: new Date().toISOString(),
      reviewHistory: [
        historyEntry('under_review', 'Marked under review.', adminName, 'admin'),
        ...row.reviewHistory,
      ],
    }))
    toast.success('Suggestion marked under review (mock)')
    return { ok: true }
  }, [suggestions, updateSuggestionRecord])

  const requestSuggestionInfo = useCallback(
    (suggestionId, message, adminName) => {
      const suggestion = suggestions.find((row) => row.id === suggestionId)
      if (!suggestion || isTerminalSuggestionStatus(suggestion.status)) return { ok: false }
      updateSuggestionRecord(suggestionId, (row) => ({
        ...row,
        status: 'ACTION_REQUIRED',
        adminMessage: message,
        updatedAt: new Date().toISOString(),
        reviewHistory: [
          historyEntry(
            'action_required',
            'Additional information requested from pharmacy.',
            adminName,
            'admin',
            message,
          ),
          ...row.reviewHistory,
        ],
      }))
      toast.success('Information request sent (mock)')
      return { ok: true }
    },
    [suggestions, updateSuggestionRecord],
  )

  const rejectSuggestion = useCallback(
    async (suggestionId, reason, adminName) => {
      const suggestion = suggestions.find((row) => row.id === suggestionId)
      if (!suggestion || isTerminalSuggestionStatus(suggestion.status)) return { ok: false }
      try {
        await adminApi.reviewMedicineSuggestion(suggestionId, { status: 'REJECTED', reviewNote: reason })
      } catch (error) {
        toast.error(error.message ?? 'Unable to reject suggestion')
        return { ok: false }
      }
      updateSuggestionRecord(suggestionId, (row) => ({
        ...row,
        status: 'REJECTED',
        adminMessage: reason,
        updatedAt: new Date().toISOString(),
        reviewHistory: [
          historyEntry('rejected', `Rejected — ${reason}`, adminName, 'admin', reason),
          ...row.reviewHistory,
        ],
      }))
      toast.success('Suggestion rejected')
      return { ok: true }
    },
    [suggestions, updateSuggestionRecord],
  )

  const approveSuggestion = useCallback(
    async ({ suggestionId, adminName, linkToMedicineId, medicinePayload }) => {
      const suggestion = suggestions.find((row) => row.id === suggestionId)
      if (!suggestion || isTerminalSuggestionStatus(suggestion.status)) return { ok: false, error: 'Invalid suggestion.' }

      let linkedId = linkToMedicineId ?? null
      if (!linkedId) {
        const created = await createMedicine(medicinePayload, adminName)
        if (!created.ok) return { ok: false, error: 'Unable to create linked medicine.' }
        linkedId = created.medicine.id
      } else if (medicinePayload) {
        await updateMedicine(linkedId, medicinePayload, adminName)
      }

      try {
        await adminApi.reviewMedicineSuggestion(suggestionId, { status: 'APPROVED' })
      } catch (error) {
        toast.error(error.message ?? 'Unable to approve suggestion')
        return { ok: false }
      }

      updateSuggestionRecord(suggestionId, (row) => ({
        ...row,
        status: 'APPROVED',
        linkedMedicineId: linkedId,
        adminMessage: '',
        updatedAt: new Date().toISOString(),
        reviewHistory: [
          historyEntry(
            'approved',
            linkedId
              ? `Approved and linked to catalogue medicine ${linkedId}.`
              : 'Suggestion approved.',
            adminName,
            'admin',
          ),
          ...row.reviewHistory,
        ],
      }))
      toast.success('Suggestion approved')
      return { ok: true, linkedMedicineId: linkedId }
    },
    [suggestions, createMedicine, updateMedicine, updateSuggestionRecord],
  )

  const respondToActionRequired = useCallback(
    ({ suggestionId, payload, pharmacyActor }) => {
      const suggestion = suggestions.find((row) => row.id === suggestionId)
      if (!suggestion || suggestion.status !== 'ACTION_REQUIRED') return { ok: false }
      updateSuggestionRecord(suggestionId, (row) => ({
        ...row,
        ...payload,
        status: 'PENDING_REVIEW',
        adminMessage: '',
        updatedAt: new Date().toISOString(),
        reviewHistory: [
          historyEntry(
            'pharmacy_response',
            'Pharmacy submitted requested information.',
            pharmacyActor,
            'pharmacy',
            payload.additionalNotes,
          ),
          ...row.reviewHistory,
        ],
      }))
      toast.success('Response submitted (mock)')
      return { ok: true }
    },
    [suggestions, updateSuggestionRecord],
  )

  const value = useMemo(
    () => ({
      loadState,
      medicines,
      categories: MEDICINE_CATEGORIES,
      suggestions,
      ensureLoaded,
      retryLoad,
      getMedicineById,
      getSuggestionById,
      getInventoryReferenceCount,
      findDuplicates,
      createMedicine,
      updateMedicine,
      setCatalogueStatus,
      submitSuggestion,
      markSuggestionUnderReview,
      requestSuggestionInfo,
      rejectSuggestion,
      approveSuggestion,
      respondToActionRequired,
    }),
    [
      loadState,
      medicines,
      suggestions,
      ensureLoaded,
      retryLoad,
      getMedicineById,
      getSuggestionById,
      getInventoryReferenceCount,
      findDuplicates,
      createMedicine,
      updateMedicine,
      setCatalogueStatus,
      submitSuggestion,
      markSuggestionUnderReview,
      requestSuggestionInfo,
      rejectSuggestion,
      approveSuggestion,
      respondToActionRequired,
    ],
  )

  return <MedicineCatalogueContext.Provider value={value}>{children}</MedicineCatalogueContext.Provider>
}

export function useMedicineCatalogue() {
  const context = useContext(MedicineCatalogueContext)
  if (!context) throw new Error('useMedicineCatalogue must be used within MedicineCatalogueProvider')
  return context
}
