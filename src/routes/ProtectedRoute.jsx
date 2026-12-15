import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { ErrorState } from '../components/feedback/ErrorState'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { restoreSession } from '../features/auth/authSlice'
import { useAuth, useAuthError, useAuthStatus } from '../hooks/useAuth'
import { routePaths } from './routePaths'

export function ProtectedRoute() {
  const dispatch = useDispatch()
  const user = useAuth()
  const status = useAuthStatus()
  const authError = useAuthError()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Checking session" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-lg">
          <ErrorState
            title="Could not verify your session"
            description={authError ?? 'The API could not be reached. Check your connection and try again.'}
            onRetry={() => dispatch(restoreSession())}
          />
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to={routePaths.login} replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
