import { useEffect, useMemo, useRef, useState } from 'react'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { pharmacyApi } from '../../../../services/pharmacyApi'
import { getInventorySellableQuantity } from '../../utils/offlineSaleCalculations'
import { SubstituteModal } from './SubstituteModal'

export function SaleMedicineSearchCell({ value, inventoryId, catalogueId, onSelect, medicines, batches }) {
  const [query, setQuery] = useState(value || '')
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const [substitutesFor, setSubstitutesFor] = useState(null)
  const [catalogue, setCatalogue] = useState({ term: '', items: [] })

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

  // Catalogue search, so medicines that are not stocked can still be looked up.
  const term = query.trim()
  useEffect(() => {
    if (!open || term.length < 3) return undefined
    let cancelled = false
    const timer = setTimeout(() => {
      pharmacyApi
        .searchSaleCatalogue(term)
        .then((data) => !cancelled && setCatalogue({ term, items: data.medicines || [] }))
        .catch(() => !cancelled && setCatalogue({ term, items: [] }))
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open, term])

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return (medicines || [])
      .filter((row) => row.isActive !== false)
      .map((row) => ({
        ...row,
        sellable: getInventorySellableQuantity(batches, row.id),
      }))
      .filter((row) => row.sellable > 0)
      .filter((row) => {
        if (!needle) return true
        const haystack = [row.name, row.brand, row.composition, row.pharmacySku, row.strength]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return haystack.includes(needle)
      })
      .slice(0, 8)
  }, [batches, medicines, query])

  const catalogueResults = useMemo(() => {
    if (term.length < 3 || catalogue.term !== term) return []
    const shown = new Set(results.map((row) => row.catalogueId))
    return catalogue.items.filter((item) => !shown.has(String(item.id)))
  }, [catalogue, results, term])

  // The line's own catalogueId covers picks outside the loaded inventory page.
  const selectedCatalogueId = inventoryId
    ? catalogueId || (medicines || []).find((row) => row.id === inventoryId)?.catalogueId
    : null

  const select = (row) => {
    onSelect(row)
    setQuery(row.name)
    setOpen(false)
  }

  const showDropdown = open && (query.length >= 1 || results.length > 0)

  return (
    <div ref={containerRef} className="relative min-w-[14rem] w-full max-w-[20rem]">
      <SearchInput
        label="Medicine"
        placeholder="Search medicine or salt"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
      />
      {inventoryId ? <p className="mt-1 text-xs text-muted">Stock item selected</p> : null}
      {selectedCatalogueId ? (
        <button
          type="button"
          className="mt-2 text-sm font-medium text-primary underline"
          onClick={() => {
            setSubstitutesFor(selectedCatalogueId)
            setOpen(false)
          }}
        >
          View substitutes & margins
        </button>
      ) : null}
      {showDropdown ? (
        // In normal flow: the sales table scrolls horizontally and would clip a floating list.
        <ul className="mt-1 max-h-72 w-full overflow-auto rounded-lg border border-line bg-surface shadow-card">
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted">No in-stock medicines match</li>
          ) : (
            results.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-canvas"
                  onClick={() => select(row)}
                >
                  <span className="font-medium text-ink">{row.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {row.brand || '—'} · Available {row.sellable}
                  </span>
                </button>
              </li>
            ))
          )}
          {catalogueResults.length > 0 ? (
            <li className="border-t border-line px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              From medicine catalogue
            </li>
          ) : null}
          {catalogueResults.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-canvas"
                onClick={() => {
                  setSubstitutesFor(String(item.id))
                  setOpen(false)
                }}
              >
                <span className="font-medium text-ink">{item.name}</span>
                <span className="mt-0.5 block text-xs text-muted">{item.manufacturer}</span>
                <span className="block text-xs text-primary">Check stock & substitutes</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {substitutesFor ? (
        <SubstituteModal
          key={substitutesFor}
          medicineId={substitutesFor}
          onSelect={select}
          onClose={() => setSubstitutesFor(null)}
        />
      ) : null}
    </div>
  )
}
