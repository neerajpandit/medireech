import { Card } from '../../../../components/ui/Card'
import { Skeleton } from '../../../../components/ui/Skeleton'

export function ReservationListSkeleton() {
  return (
    <Card title="Reservations" description="Loading reservation queue…" padded={false}>
      <div className="space-y-3 p-5">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    </Card>
  )
}
