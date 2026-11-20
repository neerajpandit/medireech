import { ActivityList } from '../../../../components/ui/ActivityList'
import { formatDateTime } from '../../../../utils/format'

export function MedicineActivityTimeline({ history }) {
  if (!history?.length) {
    return <p className="text-sm text-muted">No activity recorded yet for this medicine.</p>
  }

  const items = [...history]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .map((entry) => ({
      id: entry.id,
      title: entry.summary,
      meta: `${formatDateTime(entry.at)} · ${entry.actorType === 'admin' ? 'Admin' : 'System'} · ${entry.actor}`,
    }))

  return <ActivityList items={items} />
}
