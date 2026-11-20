import { RESERVATION_STATUS, RESERVATION_TAB_STATUSES } from '../../../../constants/reservationStatus'
import { cn } from '../../../../utils/cn'

export function ReservationStatusTabs({ activeStatus, counts, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Reservation status"
      className="flex gap-1 overflow-x-auto border-b border-line pb-px"
    >
      {RESERVATION_TAB_STATUSES.map((status) => {
        const selected = activeStatus === status
        const count = counts[status] ?? 0
        const label = RESERVATION_STATUS[status]?.label ?? status

        return (
          <button
            key={status}
            type="button"
            role="tab"
            id={`reservation-tab-${status}`}
            aria-selected={selected}
            aria-controls={`reservation-panel-${status}`}
            onClick={() => onChange(status)}
            className={cn(
              'shrink-0 rounded-t-lg px-3 py-2.5 text-sm font-medium transition',
              selected
                ? 'border border-b-0 border-line bg-surface text-primary'
                : 'text-muted hover:bg-canvas hover:text-ink',
            )}
          >
            {label}
            <span className="ml-1.5 tabular-nums text-xs text-muted">({count})</span>
          </button>
        )
      })}
    </div>
  )
}
