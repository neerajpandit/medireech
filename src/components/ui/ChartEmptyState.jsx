import { EmptyState } from './EmptyState'

export function ChartEmptyState({ title = 'No chart data', description = 'Adjust filters or date range to see analytics.' }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-line bg-canvas px-4">
      <EmptyState title={title} description={description} />
    </div>
  )
}
