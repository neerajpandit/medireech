import { cn } from '../../utils/cn'

export function fieldClassName(invalid) {
  return cn(
    'min-h-10 w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink outline-none transition placeholder:text-muted focus:ring-2 disabled:cursor-not-allowed disabled:bg-canvas',
    invalid
      ? 'border-danger focus:border-danger focus:ring-danger/20'
      : 'border-line focus:border-primary focus:ring-primary/20',
  )
}
