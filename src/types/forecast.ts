import type { ForecastModelId, SeriesKind } from './energy'

export interface TimePoint {
  timestamp: string
  value: number
}

export interface ForecastPoint {
  timestamp: string
  predicted: number
  lower: number
  upper: number
  actual?: number
  historical?: number
}

export interface ModelMetrics {
  mae: number
  rmse: number
  mape: number
  samples: number
}

export interface ModelEvaluation {
  modelId: ForecastModelId
  modelName: string
  series: SeriesKind
  metrics: ModelMetrics
  predictions: ForecastPoint[]
  limitations: string
}

export interface BacktestResult {
  modelId: ForecastModelId
  series: SeriesKind
  trainSize: number
  testSize: number
  metrics: ModelMetrics
  points: ForecastPoint[]
}

export interface ForecastRun {
  modelId: ForecastModelId
  series: SeriesKind
  generatedAt: string
  horizonHours: number
  history: TimePoint[]
  forecast: ForecastPoint[]
  metrics: ModelMetrics
  residualStd: number
}
