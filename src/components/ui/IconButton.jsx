import { cn } from '../../utils/cn'

export function IconButton({ label, className, children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
