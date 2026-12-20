import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CHART_COLORS } from '../../constants/theme'
import type { ForecastPoint, TimePoint } from '../../types/forecast'
import { formatStamp } from '../../utils/dates'
import { ChartTooltip } from './ChartTooltip'

export function ForecastChart({
  history,
  forecast,
  unit = 'MW',
}: {
  history: TimePoint[]
  forecast: ForecastPoint[]
  unit?: string
}) {
  const data = [
    ...history.map((point) => ({
      timestamp: point.timestamp,
      historical: point.value,
      predicted: undefined as number | undefined,
      band: undefined as [number, number] | undefined,
      actual: undefined as number | undefined,
    })),
    ...forecast.map((point) => ({
      timestamp: point.timestamp,
      historical: undefined as number | undefined,
      predicted: point.predicted,
      band: [point.lower, point.upper] as [number, number],
      actual: point.actual,
    })),
  ]

  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
          <Area dataKey="band" name="Confidence" stroke="none" fill={CHART_COLORS.band} isAnimationActive={false} />
          <Line
            type="monotone"
            dataKey="historical"
            name="Historical"
            stroke={CHART_COLORS.cyan}
            dot={false}
            strokeWidth={2}
            isAnimationActive={false}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            name="Predicted"
            stroke={CHART_COLORS.orange}
            strokeDasharray="6 4"
            dot={false}
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="actual"
            name="Actual"
            stroke={CHART_COLORS.green}
            dot={false}
            strokeWidth={2}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
