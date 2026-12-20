import type { ForecastHorizon } from '../types/energy'
import type { TimePoint } from '../types/forecast'
import { aggregateDaily } from '../data/aggregations'
import type { EnergyRecord, SeriesKind } from '../types/energy'

export function horizonSteps(horizon: ForecastHorizon): { steps: number; stepHours: number } {
  switch (horizon) {
    case 'hourly':
      return { steps: 24, stepHours: 1 }
    case 'daily':
      return { steps: 14, stepHours: 24 }
    case 'weekly':
      return { steps: 8, stepHours: 24 * 7 }
    case 'monthly':
      return { steps: 6, stepHours: 24 * 30 }
  }
}

export function historyForHorizon(
  records: EnergyRecord[],
  kind: SeriesKind,
  horizon: ForecastHorizon,
): TimePoint[] {
  if (horizon === 'hourly') {
    return records.map((record) => ({
      timestamp: record.timestamp,
      value: kind === 'demand' ? record.demandMw : record.solarMw,
    }))
  }
  return aggregateDaily(records, kind)
}
