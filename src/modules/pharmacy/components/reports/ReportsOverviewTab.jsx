import { Card } from '../../../../components/ui/Card'
import { ChartEmptyState } from '../../../../components/ui/ChartEmptyState'
import { SimpleHorizontalBarChart } from '../../../../components/ui/SimpleHorizontalBarChart'
import { SimpleLineChart } from '../../../../components/ui/SimpleLineChart'
import { SimplePieChart } from '../../../../components/ui/SimplePieChart'
import { StatCard } from '../../../../components/ui/StatCard'
import { formatNumber } from '../../../../utils/format'

export function ReportsOverviewTab({ kpis, trend, statusDistribution, medicineDemand, responseTimeAvg }) {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total reservations" value={kpis.total} hint={kpis.totalCompare.label} tone="primary" />
        <StatCard label="Confirmed reservations" value={kpis.confirmed} hint={kpis.confirmedCompare.label} tone="info" />
        <StatCard label="Completed pickups" value={kpis.collected} hint={kpis.collectedCompare.label} tone="primary" />
        <StatCard label="Rejected reservations" value={kpis.rejected} hint={kpis.rejectedCompare.label} tone="danger" />
        <StatCard label="Expired reservations" value={kpis.expired} hint={kpis.expiredCompare.label} tone="neutral" />
        <StatCard
          label="Pickup completion rate"
          value={kpis.pickupRateLabel ?? '—'}
          hint="Collected ÷ confirmed reservations in range"
          tone="primary"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card title="Reservation activity trend" description="Requests in the selected period.">
          {trend.length ? (
            <SimpleLineChart data={trend} seriesLabel="Reservations" />
          ) : (
            <ChartEmptyState title="No reservation activity" />
          )}
        </Card>
        <Card title="Reservation status distribution" description="Counts in the selected period.">
          {statusDistribution.length ? (
            <SimplePieChart data={statusDistribution} />
          ) : (
            <ChartEmptyState title="No status data" />
          )}
        </Card>
        <Card title="Most requested medicines" description="Total requested quantity in period.">
          {medicineDemand.length ? (
            <SimpleHorizontalBarChart data={medicineDemand} seriesLabel="Units requested" />
          ) : (
            <ChartEmptyState title="No medicine demand data" />
          )}
        </Card>
        <Card title="Pharmacy response time" description="Average minutes for requests with a recorded response.">
          <p className="text-3xl font-semibold text-ink">
            {responseTimeAvg === null ? '—' : `${formatNumber(responseTimeAvg)} min`}
          </p>
          <p className="mt-2 text-sm text-muted">
            {responseTimeAvg === null
              ? 'No valid response timestamps in this period.'
              : 'Based on confirmed, rejected and expired responses only.'}
          </p>
        </Card>
      </section>
    </div>
  )
}
