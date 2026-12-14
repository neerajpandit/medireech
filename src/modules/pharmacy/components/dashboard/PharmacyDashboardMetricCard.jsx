import { StatCard } from '../../../../components/ui/StatCard'

export function PharmacyDashboardMetricCard({ label, metric, hint, tone = 'primary', icon }) {
  const value = metric?.display ?? (typeof metric === 'string' || typeof metric === 'number' ? metric : 'Not available')

  return (
    <StatCard
      label={label}
      value={value}
      hint={hint ?? metric?.hint ?? undefined}
      tone={tone}
      icon={icon}
    />
  )
}