import { cn } from '../../../utils/cn'

export function CustomerSegmentedControl({ options, value, onChange, ariaLabel }) {
  return (
    <div
      className="flex w-full gap-1 rounded-xl border border-line bg-canvas p-1 sm:inline-flex sm:w-auto"
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const selected = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            className={cn(
              'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition sm:flex-initial sm:px-4',
              selected ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
            onClick={() => onChange(option.value)}
          >
            {option.icon ? <option.icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
            <span className="truncate">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}