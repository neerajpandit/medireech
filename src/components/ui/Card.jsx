import { cn } from '../../utils/cn'

export function Card({
  title,
  description,
  action,
  children,
  padded = true,
  className,
}) {
  return (
    <section className={cn('rounded-card border border-line bg-surface shadow-card', className)}>
      {title || description || action ? (
        <header className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title ? <h2 className="text-base font-semibold text-ink">{title}</h2> : null}
            {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
<<<<<<< HEAD
      <div className={padded ? 'p-5' : undefined}>{children}</div>
=======
      <div className={cn(padded ? 'p-5' : undefined, 'min-w-0 max-w-full')}>{children}</div>
>>>>>>> origin/feature/frontend-integration
    </section>
  )
}
