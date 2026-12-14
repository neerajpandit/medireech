import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { adminApi } from '../../../services/adminApi'
import { mapServiceAreaFromApi } from '../utils/adminMappers'
import { allAssignedPinCodes } from '../data/serviceAreas.mock'
import { createAuditEntry } from '../utils/auditLogger'

const ServiceAreasContext = createContext(null)

export function ServiceAreasProvider({ children, appendAudit }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [areas, setAreas] = useState([])

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    adminApi
      .listServiceAreas({ limit: 100 })
      .then((result) => {
        setAreas((result.data.areas || []).map(mapServiceAreaFromApi))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Failed to load service areas.' }))
  }, [loadState.status])

  const getAreaById = useCallback((id) => areas.find((a) => a.id === id) ?? null, [areas])

  const createArea = useCallback(
    async (payload, actor) => {
      try {
        const result = await adminApi.createServiceArea(payload)
        const record = mapServiceAreaFromApi(result.area)
        record.activityHistory = [{ at: record.createdAt, summary: 'Created', actor: actor.name }]
        setAreas((c) => [...c, record])
        appendAudit?.(
          createAuditEntry({
            actor,
            action: 'SERVICE_AREA_CREATED',
            category: 'SERVICE_AREA_MANAGEMENT',
            targetEntity: 'ServiceArea',
            targetId: record.id,
          }),
        )
        toast.success('Service area created')
        return { ok: true, id: record.id }
      } catch (error) {
        toast.error(error.message ?? 'Unable to create service area')
        return { ok: false }
      }
    },
    [appendAudit],
  )

  const updateArea = useCallback(
    async (areaId, payload, actor) => {
      try {
        await adminApi.updateServiceArea(areaId, payload)
        setAreas((c) =>
          c.map((a) =>
            a.id === areaId
              ? {
                  ...a,
                  ...payload,
                  updatedAt: new Date().toISOString(),
                  activityHistory: [
                    { at: new Date().toISOString(), summary: 'Updated', actor: actor.name },
                    ...a.activityHistory,
                  ],
                }
              : a,
          ),
        )
        toast.success('Service area updated')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to update service area')
        return { ok: false }
      }
    },
    [],
  )

  const setAreaStatus = useCallback(
    async (areaId, status, actor) => {
      try {
        await adminApi.updateServiceArea(areaId, { status })
        setAreas((c) =>
          c.map((a) =>
            a.id === areaId
              ? {
                  ...a,
                  status,
                  updatedAt: new Date().toISOString(),
                  activityHistory: [
                    { at: new Date().toISOString(), summary: `Status ${status}`, actor: actor.name },
                    ...a.activityHistory,
                  ],
                }
              : a,
          ),
        )
        toast.success(`Service area ${status.toLowerCase()}`)
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to update service area status')
        return { ok: false }
      }
    },
    [],
  )

  const validatePinCodes = useCallback(
    (pinCodes, excludeId = null) => {
      const assigned = allAssignedPinCodes(areas, excludeId)
      const duplicates = pinCodes.filter((pin) => assigned.has(pin))
      return { ok: duplicates.length === 0, duplicates }
    },
    [areas],
  )

  const value = useMemo(
    () => ({
      loadState,
      areas,
      ensureLoaded,
      getAreaById,
      createArea,
      updateArea,
      setAreaStatus,
      validatePinCodes,
    }),
    [loadState, areas, ensureLoaded, getAreaById, createArea, updateArea, setAreaStatus, validatePinCodes],
  )

  return <ServiceAreasContext.Provider value={value}>{children}</ServiceAreasContext.Provider>
}

export function useServiceAreas() {
  const ctx = useContext(ServiceAreasContext)
  if (!ctx) throw new Error('useServiceAreas must be used within ServiceAreasProvider')
  return ctx
}
