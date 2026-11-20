import { useEffect, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { adminApi } from '../../../services/adminApi'
import { formatDateTime } from '../../../utils/format'

export function AdminNotificationsPage() {
  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)
  const [loadState, setLoadState] = useState({ status: 'loading', error: null })
  const [notifications, setNotifications] = useState([])

  const load = () => {
    setLoadState({ status: 'loading', error: null })
    adminApi
      .listNotifications({ limit: 50 })
      .then((result) => {
        setNotifications(result.data.notifications || [])
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => {
        setLoadState({ status: 'error', error: error.message ?? 'Could not load notifications.' })
      })
  }

  useEffect(() => {
    load()
  }, [])

  if (loadState.status === 'loading') {
    return <PageLoadingState label="Loading notifications…" />
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load notifications" description={loadState.error} onRetry={load} />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Notifications'}
        description={route?.handle?.description ?? 'Platform notification log.'}
      />
      <Card title={`${notifications.length} notification${notifications.length === 1 ? '' : 's'}`}>
        {notifications.length === 0 ? (
          <p className="text-sm text-muted">No notifications yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {notifications.map((row) => (
              <li key={row.id} className="py-3">
                <p className="text-sm font-medium text-ink">{row.title || row.type}</p>
                <p className="mt-1 text-sm text-muted">{row.message}</p>
                <p className="mt-1 text-xs text-muted">{formatDateTime(row.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
