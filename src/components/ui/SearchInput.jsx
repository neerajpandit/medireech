import { Search } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Input } from './Input'

export function SearchInput({ className, ...props }) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <Input className={cn('pl-9', className)} {...props} />
    </div>
  )
}
