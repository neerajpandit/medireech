import { cn } from '../../utils/cn'

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={cn('animate-pulse rounded-md bg-neutral-soft', className)} aria-hidden="true" />
}
