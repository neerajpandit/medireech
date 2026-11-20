import { ChevronRight } from 'lucide-react'
import { Link, useMatches } from 'react-router-dom'

export function Breadcrumb({ variant = 'full' }) {
  const matches = useMatches()
  const crumbs = matches.filter((match) => match.handle?.crumb)

  if (crumbs.length === 0) return null

  if (variant === 'current') {
    return <p className="truncate text-sm font-medium text-ink">{crumbs[crumbs.length - 1].handle.crumb}</p>
  }

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={crumb.id} className="flex items-center gap-1">
              {index > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
              {isLast ? (
                <span className="font-medium text-ink" aria-current="page">
                  {crumb.handle.crumb}
                </span>
              ) : (
                <Link to={crumb.pathname} className="hover:text-primary">
                  {crumb.handle.crumb}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
