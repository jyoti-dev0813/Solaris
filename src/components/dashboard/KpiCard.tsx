import { ArrowDownRight, ArrowUpRight, Info, Minus } from 'lucide-react'
import { Card } from '../ui/Card'
import { Tooltip } from '../ui/Tooltip'
import { formatNumber, formatSignedPct } from '../../utils/format'
import type { KpiMetric } from '../../types/energy'

export function KpiCard({ metric }: { metric: KpiMetric }) {
  const Icon = metric.trend === 'up' ? ArrowUpRight : metric.trend === 'down' ? ArrowDownRight : Minus
  const tone = metric.trend === 'up' ? 'text-success' : metric.trend === 'down' ? 'text-solar' : 'text-muted'

  return (
    <Card className="min-h-[148px]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{metric.label}</p>
        <Tooltip label={metric.tooltip}>
          <button type="button" className="text-muted hover:text-cyan" aria-label={`${metric.label} details`}>
            <Info size={16} />
          </button>
        </Tooltip>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold">
        {formatNumber(metric.value, metric.decimals ?? 1)}
        <span className="ml-1 text-base text-muted">{metric.unit}</span>
      </p>
      <div className={`mt-3 flex items-center gap-2 text-sm ${tone}`}>
        <Icon size={16} />
        <span>{formatSignedPct(metric.changePct)}</span>
        <span className="text-muted">vs previous period ({formatNumber(metric.previous, metric.decimals ?? 1)})</span>
      </div>
    </Card>
  )
}
