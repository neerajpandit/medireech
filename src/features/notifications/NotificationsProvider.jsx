import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { pharmacyApi } from '../../services/pharmacyApi'
import { mapNotificationFromApi } from '../../modules/pharmacy/utils/pharmacyMappers'

const NotificationsContext = createContext(null)

export function NotificationsProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [items, setItems] = useState([])

  const loadFromApi = useCallback(async () => {
    const result = await pharmacyApi.listNotifications({ limit: 50, sortOrder: 'desc' })
    setItems((result.data.notifications || []).map(mapNotificationFromApi).filter(Boolean))
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Could not load notifications.' }))
  }, [loadFromApi, loadState.status])

  const markRead = useCallback(async (id) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)))
    try {
      await pharmacyApi.markNotificationRead(id)
    } catch (error) {
      toast.error(error.message ?? 'Unable to mark notification read')
    }
  }, [])

  const markAllRead = useCallback(async () => {
    setItems((current) => current.map((item) => ({ ...item, unread: false })))
    try {
      await pharmacyApi.markAllNotificationsRead()
    } catch (error) {
      toast.error(error.message ?? 'Unable to mark notifications read')
    }
  }, [])

  const unreadCount = useMemo(() => items.filter((item) => item.unread).length, [items])

  const value = useMemo(
    () => ({
      loadState,
      items,
      unreadCount,
      ensureLoaded,
      markRead,
      markAllRead,
    }),
    [loadState, items, unreadCount, ensureLoaded, markRead, markAllRead],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider')
  return ctx
}
