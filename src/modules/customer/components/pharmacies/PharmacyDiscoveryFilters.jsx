import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Card } from '../../../../components/ui/Card'
import { Select } from '../../../../components/ui/Select'
import { cn } from '../../../../utils/cn'

const RADIUS_OPTIONS = [5, 10, 25, 50]

export function PharmacyDiscoveryFilters({
  radiusKm,
  sortBy,
  onRadiusChange,
  onSortChange,
  showSort = true,
  className,
  collapsibleOnMobile = true,
}) {
  const [open, setOpen] = useState(false)

  const fields = (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor="pharmacy-radius" className="mb-1.5 block text-sm font-medium text-ink">
          Search radius
        </label>
        <Select
          id="pharmacy-radius"
          aria-label="Radius km"
          className="min-h-11 w-full"
          value={String(radiusKm)}
          onChange={(e) => onRadiusChange(Number(e.target.value))}
        >
          {RADIUS_OPTIONS.map((km) => (
            <option key={km} value={km}>
              Within {km} km
            </option>
          ))}
        </Select>
      </div>
      {showSort ? (
        <div>
          <label htmlFor="pharmacy-sort" className="mb-1.5 block text-sm font-medium text-ink">
            Sort pharmacies
          </label>
          <Select
            id="pharmacy-sort"
            aria-label="Sort"
            className="min-h-11 w-full"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="recommended">Best match (stock + distance)</option>
            <option value="availability">Most medicines in stock</option>
            <option value="distance">Nearest first</option>
            <option value="discount">Highest discount</option>
          </Select>
        </div>
      ) : null}
    </div>
  )

  if (!collapsibleOnMobile) {
    return <div className={className}>{fields}</div>
  }

  return <MobileCollapsibleFilters className={className} open={open} setOpen={setOpen} fields={fields} />
}

function MobileCollapsibleFilters({ className, open, setOpen, fields }) {
  return (
    <div className={cn(className)}>
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink lg:hidden"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
          Filters & sort
        </span>
        <span className="text-muted">{open ? 'Hide' : 'Show'}</span>
      </button>
      <Card title="Compare options" className="hidden lg:block" padded>
        {fields}
      </Card>
      {open ? <Card className="mt-3 lg:hidden" padded>{fields}</Card> : null}
    </div>
  )
}