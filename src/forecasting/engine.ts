import { addHours, parseISO } from 'date-fns'
import { getModel } from '../constants/models'
import type { ForecastModelId, SeriesKind } from '../types/energy'
import type {
  BacktestResult,
  ForecastPoint,
  ForecastRun,
  ModelEvaluation,
  TimePoint,
} from '../types/forecast'
import { stdev } from '../utils/format'
import { computeMetrics } from './metrics'
import { createModel } from './models'

function futureStamps(lastIso: string, steps: number, stepHours: number): string[] {
  const start = parseISO(lastIso)
  return Array.from({ length: steps }, (_, index) => addHours(start, (index + 1) * stepHours).toISOString())
}

function clampForecast(series: SeriesKind, value: number): number {
  if (series === 'solar') return Math.max(0, value)
  return Math.max(0, value)
}

export function runForecast(
  history: TimePoint[],
  modelId: ForecastModelId,
  series: SeriesKind,
  steps: number,
  stepHours = 1,
): ForecastRun {
  const values = history.map((point) => point.value)
  const stamps = history.map((point) => point.timestamp)
  const model = createModel(modelId)
  model.fit(values, stamps)

  const last = history[history.length - 1]
  const future = last ? futureStamps(last.timestamp, steps, stepHours) : []
  const predicted = model.predict(steps, future).map((value) => clampForecast(series, value))

  const evalStart = Math.max(8, values.length - 72)
  const fittedTail: number[] = []
  for (let index = evalStart; index < values.length; index += 1) {
    const local = createModel(modelId)
    local.fit(values.slice(0, index), stamps.slice(0, index))
    fittedTail.push(clampForecast(series, local.predict(1, [stamps[index]])[0] ?? values[index - 1]))
  }

  const actualTail = values.slice(evalStart)
  const residuals = actualTail.map((value, index) => value - fittedTail[index])
  const residualStd = stdev(residuals)
  const metrics = computeMetrics(actualTail, fittedTail)

  const forecast: ForecastPoint[] = predicted.map((value, index) => {
    const widen = residualStd * 1.96 * (1 + index * 0.015)
    return {
      timestamp: future[index],
      predicted: value,
      lower: clampForecast(series, value - widen),
      upper: value + widen,
    }
  })

  return {
    modelId,
    series,
    generatedAt: new Date().toISOString(),
    horizonHours: steps * stepHours,
    history,
    forecast,
    metrics,
    residualStd,
  }
}

export function backtest(
  history: TimePoint[],
  modelId: ForecastModelId,
  series: SeriesKind,
  trainRatio = 0.7,
): BacktestResult {
  const split = Math.max(24, Math.floor(history.length * trainRatio))
  const train = history.slice(0, split)
  const test = history.slice(split)
  const points: ForecastPoint[] = []

  for (let i = 0; i < test.length; i += 1) {
    const known = history.slice(0, split + i)
    const model = createModel(modelId)
    model.fit(
      known.map((point) => point.value),
      known.map((point) => point.timestamp),
    )
    const predicted = clampForecast(series, model.predict(1, [test[i].timestamp])[0] ?? 0)
    points.push({
      timestamp: test[i].timestamp,
      predicted,
      actual: test[i].value,
      lower: predicted,
      upper: predicted,
    })
  }

  return {
    modelId,
    series,
    trainSize: train.length,
    testSize: test.length,
    metrics: computeMetrics(
      points.map((point) => point.actual ?? 0),
      points.map((point) => point.predicted),
    ),
    points,
  }
}

export function compareModels(history: TimePoint[], series: SeriesKind): ModelEvaluation[] {
  const ids: ForecastModelId[] = [
    'moving-average',
    'weighted-moving-average',
    'linear-regression',
    'exponential-smoothing',
    'seasonal',
  ]
  return ids.map((id) => {
    const result = backtest(history, id, series)
    const definition = getModel(id)
    return {
      modelId: id,
      modelName: definition.name,
      series,
      metrics: result.metrics,
      predictions: result.points,
      limitations: definition.limitations,
    }
  })
}

export function accuracyFromMape(mape: number): number {
  return Math.max(0, Math.min(100, 100 - mape))
}
