import { cn } from '../../../../utils/cn'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'activity', label: 'Activity history' },
  { id: 'support', label: 'Support & complaints' },
]

export function CustomerDetailTabs({ activeTab, onChange }) {
  return (
    <div role="tablist" aria-label="Customer sections" className="flex gap-1 overflow-x-auto border-b border-line pb-px">
      {tabs.map((tab) => {
        const selected = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'shrink-0 rounded-t-lg px-4 py-2.5 text-sm font-medium transition',
              selected
                ? 'border border-b-0 border-line bg-surface text-primary'
                : 'text-muted hover:bg-canvas hover:text-ink',
            )}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
