import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatNumber } from '../../utils/format'

export function SimpleLineChart({
  data,
  xKey = 'label',
  dataKey = 'reservations',
  seriesLabel = 'Value',
  valueFormatter = formatNumber,
}) {
  if (!data?.length) return null

  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="reportAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis dataKey={xKey} stroke="var(--color-muted)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis
            stroke="var(--color-muted)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            width={40}
          />
          <Tooltip
            formatter={(value) => [valueFormatter(value), seriesLabel]}
            contentStyle={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-line)',
              borderRadius: '0.75rem',
              color: 'var(--color-ink)',
            }}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="var(--color-primary)"
            fill="url(#reportAreaFill)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
