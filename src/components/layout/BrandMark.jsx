import { cn } from '../../utils/cn'

export function BrandMark({ collapsed = false, area = 'MediReech' }) {
  return (
    <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path fill="currentColor" d="M11 4h2v16h-2zM4 11h16v2H4z" />
        </svg>
      </span>
      {collapsed ? null : (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">MediReech</span>
          <span className="block truncate text-xs text-muted">{area}</span>
        </span>
      )}
    </div>
  )
}
