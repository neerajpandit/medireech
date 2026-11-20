import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatNumber } from '../../utils/format'

const palette = [
  'var(--color-primary)',
  'var(--color-secondary)',
  'var(--color-info)',
  'var(--color-pending)',
  'var(--color-danger)',
  'var(--color-neutral)',
]

export function SimplePieChart({ data, nameKey = 'name', valueKey = 'value' }) {
  if (!data?.length) return null

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey={valueKey}
            nameKey={nameKey}
            innerRadius="55%"
            outerRadius="80%"
            paddingAngle={2}
          >
            {data.map((entry, index) => (
              <Cell key={entry[nameKey]} fill={palette[index % palette.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [formatNumber(value), name]}
            contentStyle={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-line)',
              borderRadius: '0.75rem',
              color: 'var(--color-ink)',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
        {data.map((entry, index) => (
          <li key={entry[nameKey]} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: palette[index % palette.length] }}
              aria-hidden="true"
            />
            {entry[nameKey]} ({formatNumber(entry[valueKey])})
          </li>
        ))}
      </ul>
    </div>
  )
}
