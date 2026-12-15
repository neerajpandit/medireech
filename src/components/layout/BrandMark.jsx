import { cn } from '../../utils/cn'

<<<<<<< HEAD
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
=======
/** Compact, scalable MediReach identity used throughout the application shell. */
export function BrandMark({ collapsed = false, area = 'Pharmacy workspace' }) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3', collapsed && 'justify-center')}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-sm shadow-primary/20">
        <svg viewBox="0 0 40 40" className="h-7 w-7" role="img" aria-label="MediReach logo">
          <path d="M20 3.5c-8 0-14.5 6.3-14.5 14.1C5.5 27.8 20 37 20 37s14.5-9.2 14.5-19.4C34.5 9.8 28 3.5 20 3.5Z" fill="white" fillOpacity=".16" stroke="white" strokeWidth="1.6" />
          <rect x="17.3" y="10.5" width="5.4" height="18" rx="1.2" fill="white" />
          <rect x="11" y="16.8" width="18" height="5.4" rx="1.2" fill="white" />
          <circle cx="20" cy="19.5" r="2.1" fill="#1268D5" />
        </svg>
      </span>
      {collapsed ? null : (
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[17px] font-bold tracking-[-0.035em] text-ink">MediReach</span>
          <span className="mt-0.5 block truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">Your Pharmacy, Just Around the Corner.</span>
          <span className="mt-1 block truncate text-[9px] font-medium tracking-[0.07em] text-muted">PHARMACY MANAGEMENT · NEARBY DISCOVERY</span>
          <span className="sr-only">{area}</span>
>>>>>>> origin/feature/frontend-integration
        </span>
      )}
    </div>
  )
}
