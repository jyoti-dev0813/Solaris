import type { EnergyRecord, WeatherSnapshot } from '../types/energy'

export function conditionFromWeather(record: EnergyRecord): string {
  if (record.cloudCoverPct > 80 && record.humidityPct > 75) return 'Overcast'
  if (record.cloudCoverPct > 55) return 'Cloudy'
  if (record.solarRadiationWm2 > 500) return 'Clear'
  if (record.windSpeedMs > 9) return 'Windy'
  if (record.solarRadiationWm2 > 80) return 'Partly cloudy'
  return 'Night / low light'
}

export function toWeatherSnapshot(record: EnergyRecord): WeatherSnapshot {
  return {
    timestamp: record.timestamp,
    locationId: record.locationId,
    temperatureC: record.temperatureC,
    cloudCoverPct: record.cloudCoverPct,
    humidityPct: record.humidityPct,
    solarRadiationWm2: record.solarRadiationWm2,
    windSpeedMs: record.windSpeedMs,
    condition: conditionFromWeather(record),
    simulated: true,
  }
}

export interface WeatherProvider {
  getLatest(locationId: string): Promise<WeatherSnapshot | null>
  getSeries(locationId: string, hours: number): Promise<WeatherSnapshot[]>
}

export function createSyntheticWeatherProvider(records: EnergyRecord[]): WeatherProvider {
  return {
    async getLatest(locationId) {
      const series = records.filter((record) => record.locationId === locationId)
      const latest = series[series.length - 1]
      return latest ? toWeatherSnapshot(latest) : null
    },
    async getSeries(locationId, hours) {
      return records
        .filter((record) => record.locationId === locationId)
        .slice(-hours)
        .map(toWeatherSnapshot)
    },
  }
}
