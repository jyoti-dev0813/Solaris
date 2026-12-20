export type DataSource = 'demo' | 'import'

export type TimeRangeKey = '24h' | '7d' | '30d' | '90d'

export type ForecastHorizon = 'hourly' | 'daily' | 'weekly' | 'monthly'

export type ForecastModelId =
  | 'moving-average'
  | 'weighted-moving-average'
  | 'linear-regression'
  | 'exponential-smoothing'
  | 'seasonal'

export type SeriesKind = 'demand' | 'solar'

export interface LocationProfile {
  id: string
  name: string
  region: string
  latitude: number
  timezone: string
  climate: 'temperate' | 'coastal' | 'arid' | 'cool'
  solarCapacityMw: number
  peakDemandMw: number
}

export interface EnergyRecord {
  timestamp: string
  locationId: string
  demandMw: number
  solarMw: number
  temperatureC: number
  cloudCoverPct: number
  humidityPct: number
  solarRadiationWm2: number
  windSpeedMs: number
  source: DataSource
}

export interface WeatherSnapshot {
  timestamp: string
  locationId: string
  temperatureC: number
  cloudCoverPct: number
  humidityPct: number
  solarRadiationWm2: number
  windSpeedMs: number
  condition: string
  simulated: true
}

export interface KpiMetric {
  id: string
  label: string
  value: number
  unit: string
  previous: number
  changePct: number
  trend: 'up' | 'down' | 'flat'
  tooltip: string
  decimals?: number
}

export interface QualityIssue {
  type: 'missing' | 'duplicate' | 'invalid-timestamp' | 'invalid-type' | 'out-of-range'
  row: number
  column?: string
  message: string
}

export interface DataQualityReport {
  totalRows: number
  validRows: number
  missingValues: number
  duplicateRecords: number
  invalidTimestamps: number
  invalidTypes: number
  issues: QualityIssue[]
}

export interface AppSettings {
  locationId: string
  timeRange: TimeRangeKey
  forecastModel: ForecastModelId
  theme: 'dark' | 'light'
  reducedMotion: boolean
  notifications: boolean
  compactCharts: boolean
}

export interface SessionUser {
  name: string
  email: string
  role: string
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  createdAt: string
  read: boolean
}
