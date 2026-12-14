import { useEffect, useMemo, useRef, useState } from 'react'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { Button } from '../../../../components/ui/Button'
import { filterSelectableCatalogueMedicines, mapCatalogueMedicineRow } from '../../utils/catalogueQueries'

export function PurchaseMedicineSearchCell({
  value,
  catalogueId,
  medicineMode,
  onSelectCatalogue,
  onEnableCustom,
  onNameChange,
  catalogueMedicines,
  categories,
}) {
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

  const results = useMemo(
    () =>
      filterSelectableCatalogueMedicines(catalogueMedicines, query, [], categories)
        .slice(0, 8)
        .map((medicine) => mapCatalogueMedicineRow(medicine, categories)),
    [catalogueMedicines, query, categories],
  )

  const showDropdown = open && (query.length >= 1 || results.length > 0)

  return (
    <div ref={containerRef} className="relative min-w-[15rem] w-full max-w-[20rem]">
      <SearchInput
        label="Medicine"
        placeholder="Search medicine name"
        value={query}
        onChange={(event) => {
          const next = event.target.value
          setQuery(next)
          onNameChange(next)
          setOpen(true)
          if (!next.trim()) onEnableCustom()
        }}
        onFocus={() => setOpen(true)}
      />
      {medicineMode === 'catalogue' && catalogueId ? (
        <p className="mt-1 text-xs text-success">Catalogue medicine linked</p>
      ) : null}
      {medicineMode === 'custom' ? (
        <p className="mt-1 text-xs text-muted">Pharmacy-only (not in catalogue)</p>
      ) : null}
      {showDropdown ? (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-line bg-surface shadow-card">
          {results.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-canvas"
                onClick={() => {
                  onSelectCatalogue(row)
                  setQuery(row.name)
                  setOpen(false)
                }}
              >
                <span className="font-medium text-ink">{row.name}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {row.brand} · {row.strength}
                </span>
              </button>
            </li>
          ))}
          <li className="border-t border-line p-2">
            <Button type="button" size="sm" variant="ghost" className="w-full justify-start" onClick={onEnableCustom}>
              Not in catalogue — add as pharmacy-only
            </Button>
          </li>
        </ul>
      ) : null}
    </div>
  )
}