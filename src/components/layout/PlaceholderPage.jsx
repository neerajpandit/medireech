import { Inbox } from 'lucide-react'
import { useMatches } from 'react-router-dom'
import { EmptyState } from '../ui/EmptyState'
import { PageHeader } from './PageHeader'

export function PlaceholderPage() {
  const matches = useMatches()
  const current = [...matches].reverse().find((match) => match.handle?.title)
  const title = current?.handle?.title ?? 'Module'
  const description = current?.handle?.description ?? 'This screen will be added in a later phase.'

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <div className="rounded-card border border-line bg-surface shadow-card">
        <EmptyState
          icon={Inbox}
          title={`${title} is not available yet`}
          description="The route and shared layout are ready. This phase does not include the business workflow."
        />
      </div>
    </div>
  )
}
