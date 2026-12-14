import { cn } from '../../utils/cn'
import { formatNumber } from '../../utils/format'

const tones = {
  primary: 'bg-mint text-primary',
  success: 'bg-success-soft text-success',
  pending: 'bg-pending-soft text-pending',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-neutral-soft text-neutral',
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  return (
    <article className="rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            {typeof value === 'number' ? formatNumber(value) : value}
          </p>
          {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
        </div>
        {Icon ? (
          <span className={cn('rounded-lg p-2', tones[tone] ?? tones.primary)}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        ) : null}
      </div>
    </article>
  )
}
