<<<<<<< HEAD
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
=======
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
>>>>>>> origin/feature/frontend-integration
import { ErrorState } from '../components/feedback/ErrorState'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { ADMIN_ROLES, PHARMACY_ROLES } from '../constants/roles'
import { LoginPage } from '../features/auth/components/LoginPage'
import { RegisterPage } from '../features/auth/components/RegisterPage'
<<<<<<< HEAD
import { useAuth, useAuthStatus } from '../hooks/useAuth'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
=======
import { CustomerLayout } from '../modules/customer/layouts/CustomerLayout'
import { customerRoutes } from '../modules/customer/routes'
>>>>>>> origin/feature/frontend-integration
import { adminNavigation } from '../modules/admin/config/navigation'
import { adminRoutes } from '../modules/admin/routes'
import { pharmacyNavigation } from '../modules/pharmacy/config/navigation'
import { pharmacyRoutes } from '../modules/pharmacy/routes'
import { NotFound } from './NotFound'
import { PharmacyOperationalGuard } from './PharmacyOperationalGuard'
import { ProtectedRoute } from './ProtectedRoute'
import { RoleGuard } from './RoleGuard'
<<<<<<< HEAD
import { homePathForRole, routePaths } from './routePaths'

function HomeRedirect() {
  const user = useAuth()
  const status = useAuthStatus()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Checking session" />
      </div>
    )
  }

  if (!user) return <Navigate to={routePaths.login} replace />
  return <Navigate to={homePathForRole(user.role)} replace />
}
=======
import { routePaths } from './routePaths'
>>>>>>> origin/feature/frontend-integration

function RouteError() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-lg">
        <ErrorState
          title="This page could not be displayed"
<<<<<<< HEAD
          description="Reload MediReech and try the screen again."
=======
          description="Reload MediReach and try the screen again."
>>>>>>> origin/feature/frontend-integration
          onRetry={() => window.location.reload()}
        />
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
<<<<<<< HEAD
      { path: '/', element: <HomeRedirect /> },
=======
      {
        element: <CustomerLayout />,
        children: customerRoutes,
      },
>>>>>>> origin/feature/frontend-integration
      { path: routePaths.login, element: <LoginPage /> },
      { path: routePaths.register, element: <RegisterPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <RoleGuard allow={PHARMACY_ROLES} />,
            children: [
              {
                path: routePaths.pharmacy.root,
                handle: { crumb: 'Pharmacy' },
                element: <DashboardLayout area="Pharmacy" navigation={pharmacyNavigation} />,
                children: [
                  {
                    element: <PharmacyOperationalGuard />,
                    children: pharmacyRoutes,
                  },
                ],
              },
            ],
          },
          {
            element: <RoleGuard allow={ADMIN_ROLES} />,
            children: [
              {
                path: routePaths.admin.root,
                handle: { crumb: 'Admin' },
                element: <DashboardLayout area="Super admin" navigation={adminNavigation} />,
                children: adminRoutes,
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export function AppRoutes() {
  return <RouterProvider router={router} />
}
