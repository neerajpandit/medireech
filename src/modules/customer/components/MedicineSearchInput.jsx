import { Search } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from '../../../components/ui/Input'
import { cn } from '../../../utils/cn'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useMedicineAutocomplete } from '../hooks/useMedicineAutocomplete'
import { customerRoutePaths, medicinesSearchUrl } from '../routes/customerRoutePaths'
import { suggestionLine } from '../utils/medicineDisplay'

export function MedicineSearchInput({
  id: idProp,
  initialQuery = '',
  value: controlledValue,
  onValueChange,
  autoFocus = false,
  className,
  onSubmitQuery,
}) {
  const generatedId = useId()
  const inputId = idProp || generatedId
  const listboxId = `${inputId}-suggestions`
  const navigate = useNavigate()
  const [uncontrolledQuery, setUncontrolledQuery] = useState(initialQuery)
  const isControlled = controlledValue !== undefined
  const query = isControlled ? controlledValue : uncontrolledQuery
  const setQuery = (next) => {
    if (isControlled) {
      onValueChange?.(next)
    } else {
      setUncontrolledQuery(next)
    }
  }
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const wrapRef = useRef(null)
  const debounced = useDebouncedValue(query, 300)
  const { suggestions, isLoading, isEmpty, error, minQueryLength } = useMedicineAutocomplete(debounced, {
    enabled: true,
  })

  useEffect(() => {
    if (!isControlled) {
      setUncontrolledQuery(initialQuery)
    }
  }, [initialQuery, isControlled])

  useEffect(() => {
    setActiveIndex(-1)
  }, [suggestions])

  useEffect(() => {
    function onPointerDown(event) {
      if (!wrapRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  function submitSearch(value) {
    const trimmed = value.trim()
    if (trimmed.length < minQueryLength) return
    setOpen(false)
    if (onSubmitQuery) {
      onSubmitQuery(trimmed)
      return
    }
    navigate(medicinesSearchUrl(trimmed))
  }

  function pickSuggestion(suggestion) {
    const medicineId = suggestion.medicineId || suggestion.id
    setOpen(false)
    if (medicineId) {
      navigate(customerRoutePaths.medicineDetail(medicineId))
      return
    }
    submitSearch(suggestion.name || query)
  }

  function onKeyDown(event) {
    if (!open && event.key === 'ArrowDown' && suggestions.length) {
      setOpen(true)
      setActiveIndex(0)
      event.preventDefault()
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1))
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
      return
    }

    if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        pickSuggestion(suggestions[activeIndex])
        return
      }
      submitSearch(query)
    }
  }

  const showList = open && debounced.trim().length >= minQueryLength

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <Input
          id={inputId}
          type="search"
          role="combobox"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
          placeholder="Medicine name, brand, or composition"
          className="h-12 pl-10 text-base"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </div>

      {showList ? (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-line bg-surface py-1 shadow-card"
        >
          {isLoading ? (
            <li className="px-4 py-3 text-sm text-muted">Loading suggestions…</li>
          ) : null}
          {error ? (
            <li className="px-4 py-3 text-sm text-danger" role="alert">
              {error}
            </li>
          ) : null}
          {isEmpty ? (
            <li className="px-4 py-3 text-sm text-muted">No medicines matched that text.</li>
          ) : null}
          {!isLoading && !error
            ? suggestions.map((suggestion, index) => (
                <li key={suggestion.medicineId || suggestion.id || suggestion.name} role="presentation">
                  <button
                    type="button"
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    className={cn(
                      'w-full px-4 py-2.5 text-left text-sm transition',
                      index === activeIndex ? 'bg-mint text-ink' : 'text-ink hover:bg-canvas',
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => pickSuggestion(suggestion)}
                  >
                    <span className="font-medium">{suggestion.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">{suggestionLine(suggestion)}</span>
                  </button>
                </li>
              ))
            : null}
        </ul>
      ) : null}
    </div>
  )
}