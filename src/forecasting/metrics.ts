import type { ModelMetrics } from '../types/forecast'

export function computeMetrics(actual: number[], predicted: number[]): ModelMetrics {
  const n = Math.min(actual.length, predicted.length)
  if (n === 0) {
    return { mae: 0, rmse: 0, mape: 0, samples: 0 }
  }

  let abs = 0
  let sq = 0
  let pct = 0
  let mapeCount = 0

  for (let i = 0; i < n; i += 1) {
    const error = actual[i] - predicted[i]
    abs += Math.abs(error)
    sq += error * error
    if (Math.abs(actual[i]) > 1e-6) {
      pct += Math.abs(error / actual[i])
      mapeCount += 1
    }
  }

  return {
    mae: abs / n,
    rmse: Math.sqrt(sq / n),
    mape: mapeCount === 0 ? 0 : (pct / mapeCount) * 100,
    samples: n,
  }
}
