import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_COLORS } from '../../constants/theme'
import { formatStamp } from '../../utils/dates'
import { ChartTooltip } from './ChartTooltip'

export function SeriesChart({
  data,
  lines,
  unit = 'MW',
}: {
  data: Array<Record<string, string | number>>
  lines: Array<{ key: string; name: string; color: string }>
  unit?: string
}) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis
            dataKey="timestamp"
            type="category"
            tickFormatter={(value) => formatStamp(String(value), 'MMM d HH:mm')}
            minTickGap={28}
            stroke={CHART_COLORS.muted}
            tick={{ fill: CHART_COLORS.muted, fontSize: 11 }}
          />
          <YAxis stroke={CHART_COLORS.muted} tick={{ fill: CHART_COLORS.muted, fontSize: 11 }} />
          <Tooltip content={<ChartTooltip unit={unit} />} />
          <Legend />
          {lines.map((line) => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              name={line.name}
              stroke={line.color}
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
