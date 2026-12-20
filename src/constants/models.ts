import type { ForecastModelId } from '../types/energy'

export interface ModelDefinition {
  id: ForecastModelId
  name: string
  shortName: string
  description: string
  limitations: string
}

export const FORECAST_MODELS: ModelDefinition[] = [
  {
    id: 'moving-average',
    name: 'Moving Average',
    shortName: 'MA',
    description: 'Averages a trailing window of recent observations and projects that level forward.',
    limitations:
      'Lags turning points, ignores seasonality, and flattens peaks. Best as a baseline, not a peak-demand model.',
  },
  {
    id: 'weighted-moving-average',
    name: 'Weighted Moving Average',
    shortName: 'WMA',
    description: 'Gives more weight to the newest observations so the forecast reacts faster than a simple average.',
    limitations:
      'Still has no explicit seasonal or weather terms. Sudden ramps and weekend shifts remain under-modeled.',
  },
  {
    id: 'linear-regression',
    name: 'Linear Regression',
    shortName: 'LR',
    description: 'Fits a linear trend on recent history and extrapolates that slope across the horizon.',
    limitations:
      'Assumes a straight-line trend. Daily load cycles and solar daylight curves are not captured unless the series is already aggregated.',
  },
  {
    id: 'exponential-smoothing',
    name: 'Exponential Smoothing',
    shortName: 'Holt',
    description: 'Holt linear smoothing tracks level and trend with exponentially decaying weights.',
    limitations:
      'No seasonal component. Multi-step forecasts can drift if the recent trend is noisy or reversing.',
  },
  {
    id: 'seasonal',
    name: 'Seasonal Pattern',
    shortName: 'Seasonal',
    description: 'Learns hour-of-day and weekday profiles, then scales them by the latest observed level.',
    limitations:
      'Depends on repeating calendar patterns. Unusual weather, holidays, or imported gaps can break the profile.',
  },
]

export function getModel(id: ForecastModelId): ModelDefinition {
  return FORECAST_MODELS.find((model) => model.id === id) ?? FORECAST_MODELS[4]
}
