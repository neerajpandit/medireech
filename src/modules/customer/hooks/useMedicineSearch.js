import { useEffect, useRef, useState } from 'react'
import { MIN_CATALOGUE_QUERY_LENGTH } from '../constants/search'
import { customerApi } from '../services/customerApi'

const MIN_QUERY_LENGTH = MIN_CATALOGUE_QUERY_LENGTH

export function useMedicineSearch(query, { page = 1, limit = 20, sortBy = 'relevance', sortOrder = 'desc', filters = {} } = {}) {
  const [medicines, setMedicines] = useState([])
  const [meta, setMeta] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const requestSeq = useRef(0)
  const abortRef = useRef(null)

  const trimmed = query.trim()

  useEffect(() => {
    if (trimmed.length < MIN_QUERY_LENGTH) {
      abortRef.current?.abort()
      setMedicines([])
      setMeta(null)
      setStatus('idle')
      setError(null)
      return undefined
    }

    const seq = ++requestSeq.current
    const controller = new AbortController()
    abortRef.current?.abort()
    abortRef.current = controller

    setStatus('loading')
    setError(null)

    customerApi
      .searchMedicines(
        {
          q: trimmed,
          page,
          limit,
          sortBy,
          sortOrder,
          dosageForm: filters.dosageForm || undefined,
          prescriptionType: filters.prescriptionType || undefined,
        },
        { signal: controller.signal },
      )
      .then((payload) => {
        if (seq !== requestSeq.current) return
        const rows = Array.isArray(payload.data?.medicines) ? payload.data.medicines : []
        setMedicines(rows)
        setMeta(payload.meta || { page, limit, total: rows.length, totalPages: 1 })
        setStatus('success')
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED' || seq !== requestSeq.current) return
        setMedicines([])
        setMeta(null)
        setStatus('error')
        setError(
          err.status === 429 ? 'Too many searches. Please wait a moment.' : err?.message || 'Search failed.',
        )
      })

    return () => controller.abort()
  }, [trimmed, page, limit, sortBy, sortOrder, filters.dosageForm, filters.prescriptionType])

  return {
    medicines,
    meta,
    status,
    error,
    isLoading: status === 'loading',
    isEmpty: status === 'success' && medicines.length === 0,
    minQueryLength: MIN_QUERY_LENGTH,
  }
}