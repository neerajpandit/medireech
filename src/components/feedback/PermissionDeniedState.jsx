import { ShieldOff } from 'lucide-react'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'

export function PermissionDeniedState({
  title = 'Access restricted',
  description = 'You do not have permission to view this page. Contact a Super Admin if you need access.',
  backTo,
  backLabel = 'Go back',
}) {
  return (
    <EmptyState
      icon={ShieldOff}
      title={title}
      description={description}
      action={
        backTo ? (
          <Button variant="outline" to={backTo}>
            {backLabel}
          </Button>
        ) : null
      }
    />
  )
}
