import { formatStamp } from '../../utils/dates'
import { formatNumber } from '../../utils/format'

interface TooltipPayload {
  name?: string
  value?: number | string
  color?: string
}

export function ChartTooltip({
  active,
  payload,
  label,
  unit = '',
}: {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string
  unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-cyan/20 bg-card px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 text-muted">{label ? formatStamp(String(label), 'MMM d, yyyy HH:mm') : ''}</p>
      {payload.map((item) => (
        <p key={item.name} className="flex items-center justify-between gap-4 text-text">
          <span style={{ color: item.color }}>{item.name}</span>
          <span>
            {typeof item.value === 'number' ? formatNumber(item.value, 2) : item.value} {unit}
          </span>
        </p>
      ))}
    </div>
  )
}
