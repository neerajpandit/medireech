import { Search } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useMedicineSearch } from '../hooks/useMedicineSearch'
import { useCustomerCart } from '../hooks/useCustomerCart'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import { LocationSelector } from './LocationSelector'
import { MedicineInlineResultRow } from './MedicineInlineResultRow'

/**
 * Type-ahead catalogue search with inline results and Add to cart — no navigation required.
 */
export function MedicineInlineSearch({
  id: idProp,
  initialQuery = '',
  autoFocus = false,
  showLocation = false,
  syncUrl = false,
  onQueryChange,
  dosageForm = '',
  prescriptionType = '',
  className,
}) {
  const generatedId = useId()
  const inputId = idProp || generatedId
  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(1)
  const [accumulated, setAccumulated] = useState([])
  const debounced = useDebouncedValue(query, 350)
  const { count } = useCustomerCart()

  const { medicines, meta, isLoading, isEmpty, error, minQueryLength, status } = useMedicineSearch(debounced, {
    page,
    limit: 20,
    filters: { dosageForm, prescriptionType },
  })

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    setPage(1)
    setAccumulated([])
  }, [debounced, dosageForm, prescriptionType])

  useEffect(() => {
    if (status !== 'success') return
    setAccumulated((prev) => (page === 1 ? medicines : mergeMedicines(prev, medicines)))
  }, [status, medicines, page])

  useEffect(() => {
    if (!syncUrl || typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const trimmed = debounced.trim()
    if (trimmed.length >= minQueryLength) {
      params.set('q', trimmed)
    } else {
      params.delete('q')
    }
    params.delete('page')
    const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`
    window.history.replaceState(null, '', next)
    onQueryChange?.(trimmed)
  }, [debounced, syncUrl, minQueryLength, onQueryChange])

  const canSearch = debounced.trim().length >= minQueryLength
  const total = meta?.total ?? accumulated.length
  const hasMore = meta ? meta.page < meta.totalPages : false
  const showResults = canSearch

  return (
    <div className={className}>
      <div className="rounded-2xl border border-line bg-surface p-4 shadow-card md:p-5">
        <label htmlFor={inputId} className="sr-only">
          Search medicines
        </label>
        <div className="flex flex-col gap-3 md:flex-row md:items-start">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id={inputId}
              type="search"
              autoComplete="off"
              autoFocus={autoFocus}
              placeholder="Type medicine name, brand, or composition…"
              className="h-12 pl-10 text-base"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {showLocation ? (
            <div className="flex flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
              <LocationSelector compact />
            </div>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted">
          Results update as you type. Tap <strong className="font-medium text-ink">Add</strong> for each medicine — stay
          here and keep searching.
          {count > 0 ? (
            <>
              {' '}
              <Link to={customerRoutePaths.cart} className="font-medium text-primary hover:underline">
                View your list ({count})
              </Link>
            </>
          ) : null}
        </p>
      </div>

      {showResults ? (
        <Card className="mt-4 overflow-hidden" padded={false} title={null}>
          <div className="border-b border-line px-4 py-3 md:px-5">
            <p className="text-sm text-muted" aria-live="polite">
              {isLoading && page === 1 ? (
                'Searching catalogue…'
              ) : error ? (
                <span className="text-danger">{error}</span>
              ) : (
                <>
                  {total} result{total === 1 ? '' : 's'} for “{debounced.trim()}”
                </>
              )}
            </p>
          </div>

          {isLoading && page === 1 ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          ) : null}

          {!isLoading && isEmpty ? (
            <p className="px-4 py-8 text-center text-sm text-muted md:px-5">No medicines matched. Try another spelling.</p>
          ) : null}

          {accumulated.length > 0 ? (
            <ul aria-label="Medicine search results">
              {accumulated.map((medicine) => (
                <li key={medicine.id || medicine._id}>
                  <MedicineInlineResultRow medicine={medicine} />
                </li>
              ))}
            </ul>
          ) : null}

          {hasMore ? (
            <div className="border-t border-line px-4 py-3 md:px-5">
              <Button
                type="button"
                variant="outline"
                className="w-full min-h-11 sm:w-auto"
                loading={isLoading && page > 1}
                onClick={() => setPage((current) => current + 1)}
              >
                Load more results
              </Button>
            </div>
          ) : null}
        </Card>
      ) : query.trim().length > 0 && query.trim().length < minQueryLength ? (
        <p className="mt-3 text-sm text-muted">Type at least {minQueryLength} characters to see medicines.</p>
      ) : null}

    </div>
  )
}

function mergeMedicines(existing, incoming) {
  const seen = new Set(existing.map((row) => row.id || row._id))
  const merged = [...existing]
  incoming.forEach((row) => {
    const id = row.id || row._id
    if (!seen.has(id)) {
      seen.add(id)
      merged.push(row)
    }
  })
  return merged
}
