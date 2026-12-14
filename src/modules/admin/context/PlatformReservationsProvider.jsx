import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { isOpenInvestigationStatus } from '../../../constants/reservationInvestigations'
import { adminApi } from '../../../services/adminApi'
import { mapReservationFromApi } from '../utils/adminMappers'
import { nextInvestigationId } from '../data/reservationInvestigations.mock'
import {
  enrichPlatformReservations,
  getInvestigationForReservation,
  hasOpenInvestigation,
} from '../utils/platformReservationQueries'

const PlatformReservationsContext = createContext(null)

function activity(type, summary, actor) {
  return {
    id: `iah_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    type,
    actor,
    summary,
  }
}

export function PlatformReservationsProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [reservations, setReservations] = useState([])
  const [investigations, setInvestigations] = useState([])

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    adminApi
      .listReservations({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
      .then((result) => {
        setReservations(enrichPlatformReservations((result.data.reservations || []).map(mapReservationFromApi)))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load platform reservations.' })
      })
  }, [loadState.status])

  const retryLoad = useCallback(() => {
    setLoadState({ status: 'loading', error: null })
    adminApi
      .listReservations({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
      .then((result) => {
        setReservations(enrichPlatformReservations((result.data.reservations || []).map(mapReservationFromApi)))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load platform reservations.' })
      })
  }, [])

  const getReservationById = useCallback(
    (reservationId) => reservations.find((row) => row.id === reservationId || row.code === reservationId) ?? null,
    [reservations],
  )

  const getInvestigationByReservationId = useCallback(
    (reservationId) => getInvestigationForReservation(investigations, reservationId),
    [investigations],
  )

  const flagIssue = useCallback(
    ({ reservationId, category, priority, description, context, adminUser }) => {
      if (hasOpenInvestigation(investigations, reservationId)) {
        return { ok: false, error: 'An open investigation already exists for this reservation.' }
      }
      const id = nextInvestigationId(investigations)
      const now = new Date().toISOString()
      const record = {
        id,
        reservationId,
        status: 'FLAGGED',
        category,
        priority,
        description,
        createdBy: {
          id: adminUser.id ?? 'admin',
          name: adminUser.name,
          role: adminUser.role,
        },
        createdAt: now,
        updatedAt: now,
        notes: context
          ? [
              {
                id: `note_${Date.now()}`,
                text: context,
                author: { name: adminUser.name, role: adminUser.role },
                createdAt: now,
              },
            ]
          : [],
        escalations: [],
        resolution: null,
        activityHistory: [activity('flagged', `Investigation flagged — ${description}`, adminUser.name)],
      }
      setInvestigations((current) => [record, ...current])
      toast.success('Investigation flagged (mock)', {
        description: 'Reservation lifecycle was not changed.',
      })
      return { ok: true, investigationId: id }
    },
    [investigations],
  )

  const addInternalNote = useCallback(({ reservationId, text, adminUser }) => {
    const investigation = getInvestigationForReservation(investigations, reservationId)
    if (!investigation) return { ok: false, error: 'Flag an investigation before adding notes.' }
    const note = {
      id: `note_${Date.now()}`,
      text,
      author: { name: adminUser.name, role: adminUser.role },
      createdAt: new Date().toISOString(),
    }
    setInvestigations((current) =>
      current.map((row) => {
        if (row.id !== investigation.id) return row
        return {
          ...row,
          updatedAt: note.createdAt,
          notes: [...row.notes, note],
          activityHistory: [activity('note_added', 'Internal note added', adminUser.name), ...row.activityHistory],
        }
      }),
    )
    toast.success('Internal note saved (mock)')
    return { ok: true }
  }, [investigations])

  const escalateIssue = useCallback(
    ({ reservationId, reason, priority, context, adminUser }) => {
      const investigation = getInvestigationForReservation(investigations, reservationId)
      if (!investigation || investigation.status === 'RESOLVED') {
        return { ok: false, error: 'Cannot escalate a resolved investigation.' }
      }
      const event = {
        id: `esc_${Date.now()}`,
        reason,
        priority,
        context: context ?? '',
        escalatedBy: { name: adminUser.name, role: adminUser.role },
        at: new Date().toISOString(),
      }
      setInvestigations((current) =>
        current.map((row) => {
          if (row.id !== investigation.id) return row
          return {
            ...row,
            status: 'ESCALATED',
            priority,
            updatedAt: event.at,
            escalations: [...row.escalations, event],
            activityHistory: [
              activity('escalated', `Escalated — ${reason}`, adminUser.name),
              ...row.activityHistory,
            ],
          }
        }),
      )
      toast.success('Investigation escalated (mock)')
      return { ok: true }
    },
    [investigations],
  )

  const resolveInvestigation = useCallback(
    ({ reservationId, summary, adminUser }) => {
      const investigation = getInvestigationForReservation(investigations, reservationId)
      if (!investigation || investigation.status === 'RESOLVED') {
        return { ok: false, error: 'No active investigation to resolve.' }
      }
      const resolvedAt = new Date().toISOString()
      setInvestigations((current) =>
        current.map((row) => {
          if (row.id !== investigation.id) return row
          return {
            ...row,
            status: 'RESOLVED',
            updatedAt: resolvedAt,
            resolution: {
              summary,
              resolvedBy: { name: adminUser.name, role: adminUser.role },
              resolvedAt,
            },
            activityHistory: [
              activity('resolved', `Resolved — ${summary}`, adminUser.name),
              ...row.activityHistory,
            ],
          }
        }),
      )
      toast.success('Investigation resolved (mock)', {
        description: 'Reservation status unchanged.',
      })
      return { ok: true }
    },
    [investigations],
  )

  const value = useMemo(
    () => ({
      loadState,
      reservations,
      investigations,
      ensureLoaded,
      retryLoad,
      getReservationById,
      getInvestigationByReservationId,
      flagIssue,
      addInternalNote,
      escalateIssue,
      resolveInvestigation,
      hasOpenInvestigation: (reservationId) => hasOpenInvestigation(investigations, reservationId),
      isOpenInvestigationStatus,
    }),
    [
      loadState,
      reservations,
      investigations,
      ensureLoaded,
      retryLoad,
      getReservationById,
      getInvestigationByReservationId,
      flagIssue,
      addInternalNote,
      escalateIssue,
      resolveInvestigation,
    ],
  )

  return <PlatformReservationsContext.Provider value={value}>{children}</PlatformReservationsContext.Provider>
}

export function usePlatformReservations() {
  const context = useContext(PlatformReservationsContext)
  if (!context) throw new Error('usePlatformReservations must be used within PlatformReservationsProvider')
  return context
}
