import { Card } from '../../../../components/ui/Card'

function Bar({ className }) {
  return <div className={`animate-pulse rounded-md bg-line ${className}`} />
}

export function ApprovedPharmaciesListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} className="space-y-3">
            <Bar className="h-3 w-24" />
            <Bar className="h-8 w-16" />
          </Card>
        ))}
      </div>
      <Card padded={false}>
        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <Bar key={index} className="h-10 w-full" />
          ))}
        </div>
      </Card>
    </div>
  )
}
