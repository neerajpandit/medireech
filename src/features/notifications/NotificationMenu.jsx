import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useDismiss } from '../../hooks/useDismiss'
import { routePaths } from '../../routes/routePaths'
import { PHARMACY_NOTIFICATION_CATEGORY_LABELS } from '../../constants/pharmacyNotifications'
import { useNotifications } from './NotificationsProvider'

export function NotificationMenu() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)
  const { items, unreadCount, ensureLoaded, markRead, markAllRead } = useNotifications()

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  useDismiss(open, () => setOpen(false), panelRef)

  const preview = items.slice(0, 5)

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount ? (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-card border border-line bg-surface p-2 shadow-card">
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
              onClick={() => markAllRead()}
            >
              Mark all read
            </button>
          </div>
          <ul className="mt-1 max-h-80 overflow-y-auto">
            {preview.length ? (
              preview.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="flex w-full gap-3 rounded-lg px-2 py-2 text-left hover:bg-canvas"
                    onClick={() => {
                      markRead(item.id)
                      setOpen(false)
                      if (item.href) navigate(item.href)
                      else navigate(routePaths.pharmacy.notifications)
                    }}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.unread ? 'bg-primary' : 'bg-line'}`}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-sm font-medium text-ink">{item.title}</span>
                      <span className="block text-xs text-muted">{item.body}</span>
                      <span className="block text-xs text-muted">
                        {PHARMACY_NOTIFICATION_CATEGORY_LABELS[item.category]}
                      </span>
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-2 py-3 text-sm text-muted">No notifications loaded.</li>
            )}
          </ul>
          <button
            type="button"
            className="mt-2 w-full rounded-lg px-2 py-2 text-center text-sm font-medium text-primary hover:bg-canvas"
            onClick={() => {
              setOpen(false)
              navigate(routePaths.pharmacy.notifications)
            }}
          >
            View all notifications
          </button>
        </div>
      ) : null}
    </div>
  )
}
