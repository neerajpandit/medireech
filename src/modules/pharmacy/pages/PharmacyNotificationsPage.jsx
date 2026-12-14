import { useEffect, useMemo, useState } from 'react'
import { useMatches, useNavigate } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Select } from '../../../components/ui/Select'
import { StatCard } from '../../../components/ui/StatCard'
import {
  PHARMACY_NOTIFICATION_CATEGORY,
  PHARMACY_NOTIFICATION_CATEGORY_LABELS,
} from '../../../constants/pharmacyNotifications'
import { useNotifications } from '../../../features/notifications/NotificationsProvider'
import { formatDateTime } from '../../../utils/format'

export function PharmacyNotificationsPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)
  const navigate = useNavigate()

  const { loadState, items, unreadCount, ensureLoaded, markRead, markAllRead } = useNotifications()
  const [category, setCategory] = useState('')
  const [readFilter, setReadFilter] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (category && item.category !== category) return false
      if (readFilter === 'unread' && !item.unread) return false
      if (readFilter === 'read' && item.unread) return false
      return true
    })
  }, [items, category, readFilter])

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Notifications'} description={route?.handle?.description} />
        <PageLoadingState label="Loading notifications…" />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader title={route?.handle?.title ?? 'Notifications'} description={route?.handle?.description} />
        <ErrorState title="Could not load notifications" description={loadState.error} onRetry={ensureLoaded} />
      </div>
    )
  }

  const openItem = (item) => {
    markRead(item.id)
    if (item.href) {
      navigate(item.href)
      return
    }
    setExpandedId((current) => (current === item.id ? null : item.id))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Notifications'}
        description="Mock notification centre — no live push events in this phase."
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" onClick={markAllRead}>
              Mark all as read
            </Button>
          ) : null
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total" value={items.length} tone="neutral" />
        <StatCard label="Unread" value={unreadCount} tone="pending" />
        <StatCard label="Showing" value={filtered.length} tone="info" />
      </section>

      <Card title="Filters">
        <div className="grid gap-4 md:grid-cols-2">
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'All categories' },
              ...Object.entries(PHARMACY_NOTIFICATION_CATEGORY).map(([, value]) => ({
                value,
                label: PHARMACY_NOTIFICATION_CATEGORY_LABELS[value],
              })),
            ]}
          />
          <Select
            label="Read status"
            value={readFilter}
            onChange={(e) => setReadFilter(e.target.value)}
            options={[
              { value: '', label: 'All' },
              { value: 'unread', label: 'Unread only' },
              { value: 'read', label: 'Read only' },
            ]}
          />
        </div>
      </Card>

      <Card title="Notifications" padded={false}>
        {filtered.length ? (
          <ul className="divide-y divide-line">
            {filtered.map((item) => (
              <li key={item.id} className="flex gap-3 px-4 py-4 sm:px-5">
                <span
                  className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${item.unread ? 'bg-primary' : 'bg-line'}`}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <button type="button" className="w-full text-left" onClick={() => openItem(item)}>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink">{item.title}</span>
                      <span className="text-xs text-muted">
                        {PHARMACY_NOTIFICATION_CATEGORY_LABELS[item.category]}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-muted">{item.body}</span>
                    <span className="mt-1 block text-xs text-muted">{formatDateTime(item.createdAt)}</span>
                  </button>
                  {expandedId === item.id && item.detail ? (
                    <p className="mt-2 rounded-lg bg-canvas p-3 text-sm text-ink">{item.detail}</p>
                  ) : null}
                </div>
                {!item.unread ? (
                  <span className="text-xs text-muted">Read</span>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => markRead(item.id)}>
                    Mark read
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6">
            <EmptyState title="No notifications" description="Nothing matches the selected filters." />
          </div>
        )}
      </Card>
    </div>
  )
}
