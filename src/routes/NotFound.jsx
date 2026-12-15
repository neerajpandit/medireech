import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { routePaths } from './routePaths'

export function NotFound({ embedded = false }) {
  const content = (
    <div className="rounded-card border border-line bg-surface shadow-card">
      <EmptyState
        title="Page not found"
<<<<<<< HEAD
        description="That address is not part of MediReech."
=======
        description="That address is not part of MediReach."
>>>>>>> origin/feature/frontend-integration
        action={<Button to={routePaths.login}>Back to start</Button>}
      />
    </div>
  )

  if (embedded) return content

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-lg">{content}</div>
    </div>
  )
}
