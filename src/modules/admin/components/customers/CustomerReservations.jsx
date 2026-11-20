import { useMemo, useState } from 'react'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { formatDate, formatDateTime } from '../../../../utils/format'

export function CustomerReservations({ reservations }) {
  const [status, setStatus] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    return (reservations ?? []).filter((row) => {
      if (status && row.status !== status) return false
      if (dateFrom && new Date(row.requestedAt) < new Date(dateFrom)) return false
      if (search) {
        const query = search.toLowerCase()
        const haystack = [row.code, row.pharmacyName, row.status].join(' ').toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [reservations, status, dateFrom, search])

  if (!reservations?.length) {
    return (
      <EmptyState
        title="No reservations"
        description="This customer has not placed any reservations in the mock dataset."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Input label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ID, pharmacy, status" />
        <Select
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'PENDING', label: 'Pending' },
            { value: 'CONFIRMED', label: 'Confirmed' },
            { value: 'READY_FOR_PICKUP', label: 'Ready for pickup' },
            { value: 'COLLECTED', label: 'Collected' },
            { value: 'REJECTED', label: 'Rejected' },
            { value: 'EXPIRED', label: 'Expired' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ]}
        />
        <Input label="From date" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              {['Reservation ID', 'Pharmacy', 'Date', 'Medicines', 'Status', 'Pickup'].map((header) => (
                <th key={header} className="px-4 py-3 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id} className="border-b border-line">
                <td className="px-4 py-3 font-medium">{row.code}</td>
                <td className="px-4 py-3">{row.pharmacyName}</td>
                <td className="px-4 py-3">{formatDate(row.requestedAt)}</td>
                <td className="px-4 py-3">{row.medicinesCount}</td>
                <td className="px-4 py-3">{row.status}</td>
                <td className="px-4 py-3">{row.collectedAt ? formatDateTime(row.collectedAt) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
