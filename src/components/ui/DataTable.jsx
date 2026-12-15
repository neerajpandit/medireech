import { EmptyState } from './EmptyState'
import { Skeleton } from './Skeleton'

export function DataTable({
  columns,
  rows,
  getRowKey,
<<<<<<< HEAD
=======
  onRowClick,
>>>>>>> origin/feature/frontend-integration
  loading = false,
  loadingRows = 5,
  emptyTitle = 'Nothing to show',
  emptyDescription = 'There are no records in this view.',
}) {
  if (loading) {
    return (
      <div className="space-y-3 p-5" aria-busy="true" aria-live="polite">
        {Array.from({ length: loadingRows }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (!rows?.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-canvas/60 text-muted">
            {columns.map((column) => (
              <th key={column.key} scope="col" className={`px-5 py-3 font-medium ${column.className ?? ''}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
<<<<<<< HEAD
            <tr key={getRowKey(row)} className="border-b border-line last:border-b-0 hover:bg-canvas/50">
=======
            <tr
              key={getRowKey(row)}
              className={`border-b border-line last:border-b-0 hover:bg-canvas/50 ${onRowClick ? 'cursor-pointer' : ''}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
>>>>>>> origin/feature/frontend-integration
              {columns.map((column) => (
                <td key={column.key} className={`px-5 py-3 text-ink ${column.className ?? ''}`}>
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
