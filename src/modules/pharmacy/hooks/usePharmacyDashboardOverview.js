import { useCallback, useEffect, useState } from 'react'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { resolvePharmacyDashboardQueryRange } from '../utils/pharmacyDashboardRange'

export function usePharmacyDashboardOverview(preset, customStart, customEnd) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [overview, setOverview] = useState(null)

  const load = useCallback(async () => {
    const range = resolvePharmacyDashboardQueryRange(preset, customStart, customEnd)
    if (!range) {
      setLoadState({ status: 'idle', error: null })
      setOverview(null)
      return
    }

    setLoadState({ status: 'loading', error: null })
    try {
      const data = await pharmacyApi.getDashboardOverview({
        fromDate: range.fromDate,
        toDate: range.toDate,
      })
      setOverview(data.overview)
      setLoadState({ status: 'success', error: null })
    } catch (error) {
      setLoadState({ status: 'error', error: error.message ?? 'Could not load dashboard overview.' })
    }
  }, [preset, customStart, customEnd])

  useEffect(() => {
    if (preset === 'custom' && (!customStart || !customEnd)) return
    load()
  }, [load, preset, customStart, customEnd])

  return { overview, loadState, reload: load }
}