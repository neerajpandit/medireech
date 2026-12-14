export function LoadingSpinner({ label = 'Loading', size = 'md' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  }

  return (
    <span role="status" className="inline-flex items-center gap-2 text-muted">
      <span
        className={`${sizes[size] ?? sizes.md} animate-spin rounded-full border-2 border-line border-t-primary`}
      />
      {label ? <span className="text-sm">{label}</span> : <span className="sr-only">Loading</span>}
    </span>
  )
}
