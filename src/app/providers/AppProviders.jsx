import { useEffect } from 'react'
import { Provider, useDispatch } from 'react-redux'
import { ToastProvider } from '../../components/feedback/ToastProvider'
import { clearSession, restoreSession } from '../../features/auth/authSlice'
import { NotificationsProvider } from '../../features/notifications/NotificationsProvider'
import { AdminExtendedProviders } from '../../modules/admin/context/AdminExtendedProviders'
import { MedicineCatalogueProvider } from '../../modules/admin/context/MedicineCatalogueProvider'
import { PlatformReservationsProvider } from '../../modules/admin/context/PlatformReservationsProvider'
import { registerAuthHandlers } from '../../services/interceptors'
import { store } from '../store'

function AuthBridge({ children }) {
  const dispatch = useDispatch()

  useEffect(() => {
    registerAuthHandlers({
      readAccessToken: () => null,
      handleUnauthorized: () => {
        if (store.getState().auth.status !== 'authenticated') return
        dispatch(clearSession())
      },
    })
    dispatch(restoreSession())
  }, [dispatch])

  return children
}

export function AppProviders({ children }) {
  return (
    <Provider store={store}>
      <AuthBridge>
        <ToastProvider>
          <NotificationsProvider>
            <MedicineCatalogueProvider>
              <PlatformReservationsProvider>
                <AdminExtendedProviders>{children}</AdminExtendedProviders>
              </PlatformReservationsProvider>
            </MedicineCatalogueProvider>
          </NotificationsProvider>
        </ToastProvider>
      </AuthBridge>
    </Provider>
  )
}
