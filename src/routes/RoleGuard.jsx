import { Outlet } from 'react-router-dom'
import { ErrorState } from '../components/feedback/ErrorState'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { homePathForRole } from './routePaths'

export function RoleGuard({ allow, children }) {
  const user = useAuth()
  const allowed = Boolean(user && allow.includes(user.role))

  if (!allowed) {
    const denied = (
      <ErrorState
        title="This role cannot open this area"
        description="You are signed in, but this route is limited to another role. The API still enforces the same rule."
        action={<Button to={homePathForRole(user?.role)}>Go to your dashboard</Button>}
      />
    )

    if (children !== undefined) return denied

    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
        <div className="w-full max-w-lg">{denied}</div>
      </div>
    )
  }

  return children ?? <Outlet />
}
