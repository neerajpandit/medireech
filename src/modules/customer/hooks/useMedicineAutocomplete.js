import { useEffect, useRef, useState } from 'react'
import { MIN_CATALOGUE_QUERY_LENGTH } from '../constants/search'
import { customerApi } from '../services/customerApi'

const MIN_QUERY_LENGTH = MIN_CATALOGUE_QUERY_LENGTH

export function useMedicineAutocomplete(query, { enabled = true, limit = 8 } = {}) {
  const [suggestions, setSuggestions] = useState([])
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const requestSeq = useRef(0)
  const abortRef = useRef(null)

  const trimmed = query.trim()

  useEffect(() => {
    if (!enabled || trimmed.length < MIN_QUERY_LENGTH) {
      abortRef.current?.abort()
      abortRef.current = null
      setSuggestions([])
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
      .autocompleteMedicines({ q: trimmed, limit }, { signal: controller.signal })
      .then((data) => {
        if (seq !== requestSeq.current) return
        const rows = Array.isArray(data?.suggestions) ? data.suggestions : []
        setSuggestions(rows)
        setStatus('success')
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED' || seq !== requestSeq.current) return
        setSuggestions([])
        setStatus('error')
        setError(err?.message || 'Could not load suggestions.')
      })

    return () => {
      controller.abort()
    }
  }, [trimmed, enabled, limit])

  return {
    suggestions,
    status,
    error,
    isLoading: status === 'loading',
    isEmpty: status === 'success' && suggestions.length === 0,
    minQueryLength: MIN_QUERY_LENGTH,
  }
}