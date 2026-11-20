import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { mapReservationFromApi } from '../../admin/utils/adminMappers'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { countReservationsByStatus } from '../data/reservations.mock'

const PharmacyReservationsContext = createContext(null)

export function PharmacyReservationsProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [reservations, setReservations] = useState([])

  const loadFromApi = useCallback(async () => {
    const result = await pharmacyApi.listReservations({ limit: 100, sortOrder: 'desc' })
    setReservations((result.data.reservations || []).map(mapReservationFromApi).filter(Boolean))
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Failed to load reservations.' }))
  }, [loadFromApi, loadState.status])

  const retryLoad = useCallback(() => {
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Failed to load reservations.' }))
  }, [loadFromApi])

  const replaceReservation = useCallback((reservation) => {
    const mapped = mapReservationFromApi(reservation)
    if (!mapped) return
    setReservations((current) => current.map((row) => (row.id === mapped.id ? mapped : row)))
  }, [])

  const acceptReservation = useCallback(
    async (reservationId, body = {}) => {
      try {
        const result = await pharmacyApi.acceptReservation(reservationId, body)
        replaceReservation(result.reservation)
        toast.success('Reservation accepted')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to accept reservation')
        return { ok: false, error: error.message }
      }
    },
    [replaceReservation],
  )

  const rejectReservation = useCallback(
    async (reservationId, reason) => {
      try {
        const result = await pharmacyApi.rejectReservation(reservationId, { reason })
        replaceReservation(result.reservation)
        toast.success('Reservation rejected')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to reject reservation')
        return { ok: false, error: error.message }
      }
    },
    [replaceReservation],
  )

  const markReady = useCallback(
    async (reservationId) => {
      try {
        const result = await pharmacyApi.markReservationReady(reservationId)
        replaceReservation(result.reservation)
        toast.success('Marked ready for pickup')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to mark ready')
        return { ok: false, error: error.message }
      }
    },
    [replaceReservation],
  )

  const markCollected = useCallback(
    async (reservation) => {
      try {
        const result = await pharmacyApi.collectReservation(reservation.id, {
          reservationCode: reservation.code,
        })
        replaceReservation(result.reservation)
        toast.success('Marked collected')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to mark collected')
        return { ok: false, error: error.message }
      }
    },
    [replaceReservation],
  )

  const value = useMemo(
    () => ({
      loadState,
      reservations,
      setReservations,
      ensureLoaded,
      retryLoad,
      acceptReservation,
      rejectReservation,
      markReady,
      markCollected,
      countByStatus: () => countReservationsByStatus(reservations),
    }),
    [loadState, reservations, ensureLoaded, retryLoad, acceptReservation, rejectReservation, markReady, markCollected],
  )

  return <PharmacyReservationsContext.Provider value={value}>{children}</PharmacyReservationsContext.Provider>
}

export function usePharmacyReservations() {
  const context = useContext(PharmacyReservationsContext)
  if (!context) {
    throw new Error('usePharmacyReservations must be used within PharmacyReservationsProvider')
  }
  return context
}
