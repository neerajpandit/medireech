import { useEffect, useMemo, useRef, useState } from 'react'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { getInventorySellableQuantity } from '../../utils/offlineSaleCalculations'

export function SaleMedicineSearchCell({ value, inventoryId, onSelect, medicines, batches }) {
  const [query, setQuery] = useState(value || '')
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    setQuery(value || '')
  }, [value])

  useEffect(() => {
    const handlePointer = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handlePointer)
    return () => document.removeEventListener('mousedown', handlePointer)
  }, [])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (medicines || [])
      .filter((row) => row.isActive !== false)
      .map((row) => ({
        ...row,
        sellable: getInventorySellableQuantity(batches, row.id),
      }))
      .filter((row) => row.sellable > 0)
      .filter((row) => {
        if (!term) return true
        const haystack = [row.name, row.brand, row.composition, row.pharmacySku, row.strength]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return haystack.includes(term)
      })
      .slice(0, 8)
  }, [batches, medicines, query])

  const showDropdown = open && (query.length >= 1 || results.length > 0)

  return (
    <div ref={containerRef} className="relative min-w-[14rem] w-full max-w-[20rem]">
      <SearchInput
        label="Medicine"
        placeholder="Search in-stock medicines"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
      />
      {inventoryId ? <p className="mt-1 text-xs text-muted">Stock item selected</p> : null}
      {showDropdown ? (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-line bg-surface shadow-card">
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted">No in-stock medicines match</li>
          ) : (
            results.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() => {
                    onSelect(row)
                    setQuery(row.name)
                    setOpen(false)
                  }}
                >
                  <span className="font-medium text-ink">{row.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {row.brand || '—'} · Available {row.sellable}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}