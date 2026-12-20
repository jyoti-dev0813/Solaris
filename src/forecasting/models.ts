import { parseISO } from 'date-fns'
import type { ForecastModelId } from '../types/energy'
import { mean } from '../utils/format'

export interface ForecastModel {
  id: ForecastModelId
  fit(history: number[], timestamps?: string[]): void
  predict(steps: number, futureTimestamps?: string[]): number[]
}

function lastWindow(history: number[], size: number): number[] {
  return history.slice(Math.max(0, history.length - size))
}

export class MovingAverageModel implements ForecastModel {
  id: ForecastModelId = 'moving-average'
  private window = 24
  private level = 0

  fit(history: number[]): void {
    this.window = Math.min(24, Math.max(3, Math.floor(history.length / 8) || 3))
    this.level = mean(lastWindow(history, this.window))
  }

  predict(steps: number): number[] {
    return Array.from({ length: steps }, () => this.level)
  }
}

export class WeightedMovingAverageModel implements ForecastModel {
  id: ForecastModelId = 'weighted-moving-average'
  private level = 0

  fit(history: number[]): void {
    const window = lastWindow(history, Math.min(24, history.length))
    const weightSum = (window.length * (window.length + 1)) / 2
    const weighted = window.reduce((sum, value, index) => sum + value * (index + 1), 0)
    this.level = weightSum === 0 ? 0 : weighted / weightSum
  }

  predict(steps: number): number[] {
    return Array.from({ length: steps }, () => this.level)
  }
}

export class LinearRegressionModel implements ForecastModel {
  id: ForecastModelId = 'linear-regression'
  private intercept = 0
  private slope = 0
  private n = 0

  fit(history: number[]): void {
    const window = lastWindow(history, Math.min(72, history.length))
    this.n = window.length
    if (this.n === 0) {
      this.intercept = 0
      this.slope = 0
      return
    }
    const xMean = (this.n - 1) / 2
    const yMean = mean(window)
    let num = 0
    let den = 0
    window.forEach((value, index) => {
      num += (index - xMean) * (value - yMean)
      den += (index - xMean) ** 2
    })
    this.slope = den === 0 ? 0 : num / den
    this.intercept = yMean - this.slope * xMean
  }

  predict(steps: number): number[] {
    return Array.from({ length: steps }, (_, index) => this.intercept + this.slope * (this.n + index))
  }
}

export class ExponentialSmoothingModel implements ForecastModel {
  id: ForecastModelId = 'exponential-smoothing'
  private level = 0
  private trend = 0
  private alpha = 0.35
  private beta = 0.12

  fit(history: number[]): void {
    if (history.length === 0) {
      this.level = 0
      this.trend = 0
      return
    }
    this.level = history[0]
    this.trend = history.length > 1 ? history[1] - history[0] : 0
    for (let i = 1; i < history.length; i += 1) {
      const prevLevel = this.level
      this.level = this.alpha * history[i] + (1 - this.alpha) * (this.level + this.trend)
      this.trend = this.beta * (this.level - prevLevel) + (1 - this.beta) * this.trend
    }
  }

  predict(steps: number): number[] {
    return Array.from({ length: steps }, (_, index) => this.level + this.trend * (index + 1))
  }
}

export class SeasonalPatternModel implements ForecastModel {
  id: ForecastModelId = 'seasonal'
  private hourProfile = Array.from({ length: 24 }, () => 1)
  private weekdayProfile = Array.from({ length: 7 }, () => 1)
  private level = 0
  private lastTimestamp = ''

  fit(history: number[], timestamps: string[] = []): void {
    this.level = mean(lastWindow(history, Math.min(48, history.length)))
    this.lastTimestamp = timestamps[timestamps.length - 1] ?? ''
    if (timestamps.length !== history.length || history.length < 24) {
      this.hourProfile = Array.from({ length: 24 }, () => 1)
      this.weekdayProfile = Array.from({ length: 7 }, () => 1)
      return
    }

    const hourBuckets: number[][] = Array.from({ length: 24 }, () => [])
    const dayBuckets: number[][] = Array.from({ length: 7 }, () => [])
    history.forEach((value, index) => {
      const date = parseISO(timestamps[index])
      hourBuckets[date.getUTCHours()].push(value)
      dayBuckets[date.getUTCDay()].push(value)
    })
    const global = mean(history) || 1
    this.hourProfile = hourBuckets.map((bucket) => (bucket.length ? mean(bucket) / global : 1))
    this.weekdayProfile = dayBuckets.map((bucket) => (bucket.length ? mean(bucket) / global : 1))
  }

  predict(steps: number, futureTimestamps: string[] = []): number[] {
    return Array.from({ length: steps }, (_, index) => {
      const stamp = futureTimestamps[index]
      const date = stamp
        ? parseISO(stamp)
        : this.lastTimestamp
          ? new Date(parseISO(this.lastTimestamp).getTime() + (index + 1) * 3600000)
          : new Date()
      const hourFactor = this.hourProfile[date.getUTCHours()] ?? 1
      const dayFactor = this.weekdayProfile[date.getUTCDay()] ?? 1
      return Math.max(0, this.level * hourFactor * dayFactor)
    })
  }
}

export function createModel(id: ForecastModelId): ForecastModel {
  switch (id) {
    case 'moving-average':
      return new MovingAverageModel()
    case 'weighted-moving-average':
      return new WeightedMovingAverageModel()
    case 'linear-regression':
      return new LinearRegressionModel()
    case 'exponential-smoothing':
      return new ExponentialSmoothingModel()
    case 'seasonal':
      return new SeasonalPatternModel()
  }
}
