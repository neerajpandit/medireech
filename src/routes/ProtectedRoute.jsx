import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { useAuth, useAuthStatus } from '../hooks/useAuth'
import { routePaths } from './routePaths'

export function ProtectedRoute() {
  const user = useAuth()
  const status = useAuthStatus()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Checking session" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to={routePaths.login} replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
