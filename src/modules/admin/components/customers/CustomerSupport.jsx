import { EmptyState } from '../../../../components/ui/EmptyState'
import { formatDateTime } from '../../../../utils/format'

export function CustomerSupport({ tickets }) {
  if (!tickets?.length) {
    return (
      <EmptyState
        title="No support cases"
        description="There are no support or complaint records for this customer in the mock dataset."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            {['Ticket ID', 'Subject', 'Category', 'Status', 'Created', 'Last updated'].map((header) => (
              <th key={header} className="px-4 py-3 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-b border-line">
              <td className="px-4 py-3 font-medium">{ticket.id}</td>
              <td className="px-4 py-3">{ticket.subject}</td>
              <td className="px-4 py-3">{ticket.category}</td>
              <td className="px-4 py-3">{ticket.status}</td>
              <td className="px-4 py-3">{formatDateTime(ticket.createdAt)}</td>
              <td className="px-4 py-3">{formatDateTime(ticket.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
