import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ErrorState } from '../components/feedback/ErrorState'
import { PageFallback } from '../components/layout/PageFallback'
import { ROLES } from '../constants/roles'
import { useAuth } from '../hooks/useAuth'
import { pharmacyApi } from '../services/pharmacyApi'
import { routePaths } from './routePaths'

function isPharmacySuspended(pharmacy) {
  return pharmacy?.operationalStatus === 'SUSPENDED'
}

export function PharmacyOperationalGuard() {
  const location = useLocation()
  const user = useAuth()
  const [retryKey, setRetryKey] = useState(0)
  const [state, setState] = useState({ status: 'idle', pharmacy: null, error: null })

  useEffect(() => {
    if (user?.role !== ROLES.PHARMACY_OWNER) {
      setState({ status: 'success', pharmacy: null, error: null })
      return undefined
    }

    let cancelled = false
    setState({ status: 'loading', pharmacy: null, error: null })

    pharmacyApi
      .getMyProfile()
      .then((data) => {
        if (!cancelled) {
          setState({ status: 'success', pharmacy: data.pharmacy ?? null, error: null })
        }
      })
      .catch((error) => {
        if (cancelled) return
        if (error.status === 403 || error.status === 404) {
          setState({ status: 'success', pharmacy: null, error: null })
          return
        }
        setState({
          status: 'error',
          pharmacy: null,
          error: error.message ?? 'Could not load pharmacy status.',
        })
      })

    return () => {
      cancelled = true
    }
  }, [user?.id, user?.role, retryKey])

  if (state.status === 'loading' || state.status === 'idle') {
    return <PageFallback />
  }

  if (state.status === 'error') {
    return (
      <div className="px-4 py-10">
        <ErrorState
          title="Could not load pharmacy status"
          description={state.error}
          onRetry={() => setRetryKey((current) => current + 1)}
        />
      </div>
    )
  }

  const suspended = isPharmacySuspended(state.pharmacy)
  const onReactivation = location.pathname.startsWith(routePaths.pharmacy.reactivation)

  if (suspended && !onReactivation) {
    return <Navigate to={routePaths.pharmacy.reactivation} replace />
  }

  if (!suspended && onReactivation) {
    return <Navigate to={routePaths.pharmacy.dashboard} replace />
  }

  return <Outlet />
}
