import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../../components/ui/Button'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { routePaths } from '../../../../routes/routePaths'
import { pharmacyApi } from '../../../../services/pharmacyApi'
import {
  filterPurchaseSupplierOptions,
  formatPurchaseSupplierHint,
} from '../../utils/purchaseSupplierOptions'

const REQUIRED_LABEL = 'Select Supplier (Required)'

export function PurchaseSupplierSelect({ value, onChange, error }) {
  const [options, setOptions] = useState([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const containerRef = useRef(null)

  const selected = useMemo(() => options.find((row) => row.id === value) ?? null, [options, value])

  const loadOptions = useCallback(async () => {
    setLoadState({ status: 'loading', error: null })
    try {
      const data = await pharmacyApi.listPurchaseSupplierOptions()
      setOptions(data.suppliers || [])
      setLoadState({ status: 'success', error: null })
    } catch (err) {
      setOptions([])
      setLoadState({ status: 'error', error: err.message ?? 'Could not load suppliers' })
    }
  }, [])

  useEffect(() => {
    loadOptions()
  }, [loadOptions])

  useEffect(() => {
    if (selected) {
      setQuery(selected.name)
    } else if (!value) {
      setQuery('')
    }
  }, [selected, value])

  useEffect(() => {
    const handlePointer = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointer)
    return () => document.removeEventListener('mousedown', handlePointer)
  }, [])

  const filtered = useMemo(() => filterPurchaseSupplierOptions(options, query), [options, query])
  const showDropdown = open && loadState.status === 'success'

  return (
    <div ref={containerRef} className="relative space-y-1">
      <SearchInput
        label={REQUIRED_LABEL}
        required
        placeholder="Search supplier, contact, or phone"
        value={query}
        disabled={loadState.status === 'loading'}
        onChange={(event) => {
          const next = event.target.value
          setQuery(next)
          setOpen(true)
          if (value && selected && next !== selected.name) {
            onChange('')
          }
        }}
        onFocus={() => {
          setOpen(true)
        }}
        error={error}
        aria-expanded={showDropdown}
        aria-autocomplete="list"
        role="combobox"
      />

      {loadState.status === 'loading' ? <Skeleton className="mt-1 h-4 w-40" aria-hidden /> : null}

      {loadState.status === 'error' ? (
        <motionDiv className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          <p>{loadState.error}</p>
          <Button type="button" size="sm" variant="outline" className="mt-2" onClick={loadOptions}>
            Retry
          </Button>
        </motionDiv>
      ) : null}

      {showDropdown ? (
        <ul
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-line bg-surface shadow-card"
          role="listbox"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted" role="option">
              No supplier matches “{query.trim()}”. Try another name, contact, or phone.
            </li>
          ) : (
            filtered.map((row) => (
              <li key={row.id} role="option" aria-selected={value === row.id}>
                <button
                  type="button"
                  className={`w-full px-3 py-2.5 text-left text-sm hover:bg-canvas ${
                    value === row.id ? 'bg-canvas/80' : ''
                  }`}
                  onClick={() => {
                    onChange(row.id)
                    setQuery(row.name)
                    setOpen(false)
                  }}
                >
                  <span className={`font-medium text-ink ${row.isSelf ? 'text-primary' : ''}`}>{row.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{formatPurchaseSupplierHint(row)}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}

      <p className="text-xs text-muted">
        <Link to={routePaths.pharmacy.suppliers} className="text-primary hover:underline">
          Manage suppliers
        </Link>
        {loadState.status === 'success' ? ' · Self and active suppliers only' : null}
      </p>
    </div>
  )
}

function motionDiv({ className, children }) {
  return <div className={className}>{children}</div>
}