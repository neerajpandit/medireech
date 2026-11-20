import { ChevronRight } from 'lucide-react'
import { buildCategoryBreadcrumb } from '../../../../constants/medicineCategories'

export function CategoryBreadcrumb({ categoryId, categories, className = '' }) {
  const trail = buildCategoryBreadcrumb(categoryId, categories)
  if (!trail.length) {
    return <span className="text-sm text-muted">Uncategorised</span>
  }

  return (
    <nav aria-label="Category breadcrumb" className={`flex flex-wrap items-center gap-1 text-sm ${className}`}>
      {trail.map((row, index) => (
        <span key={row.id} className="inline-flex items-center gap-1">
          {index > 0 ? <ChevronRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" /> : null}
          <span className={index === trail.length - 1 ? 'font-medium text-ink' : 'text-muted'}>{row.name}</span>
        </span>
      ))}
    </nav>
  )
}
