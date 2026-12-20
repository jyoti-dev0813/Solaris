import { addHours, startOfHour } from 'date-fns'
import { DEMO_DAYS, DEMO_SEED } from '../constants/theme'
import { LOCATIONS } from '../constants/locations'
import type { EnergyRecord, LocationProfile } from '../types/energy'
import { clamp } from '../utils/format'
import { hashString, mulberry32 } from '../utils/rng'

function climateOffsets(climate: LocationProfile['climate']) {
  switch (climate) {
    case 'coastal':
      return { temp: -1.4, cloud: 12, humidity: 10, irradiance: 0.9, wind: 1.4 }
    case 'arid':
      return { temp: 5.2, cloud: -16, humidity: -18, irradiance: 1.12, wind: 0.6 }
    case 'cool':
      return { temp: -7.5, cloud: 8, humidity: 4, irradiance: 0.78, wind: 1.1 }
    default:
      return { temp: 0, cloud: 0, humidity: 0, irradiance: 1, wind: 1 }
  }
}

function daylightFactor(hour: number, dayOfYear: number, latitude: number): number {
  const seasonal = Math.sin(((dayOfYear - 80) / 365) * Math.PI * 2)
  const sunrise = 6.4 - seasonal * 1.3 + (latitude - 35) * 0.03
  const sunset = 18.1 + seasonal * 1.4 - (latitude - 35) * 0.03
  if (hour <= sunrise || hour >= sunset) return 0
  const x = (hour - sunrise) / (sunset - sunrise)
  return Math.sin(Math.PI * x)
}

export function generateSyntheticDataset(
  days = DEMO_DAYS,
  endDate = new Date('2026-12-20T12:00:00.000Z'),
): EnergyRecord[] {
  const records: EnergyRecord[] = []
  const end = startOfHour(endDate)
  const start = addHours(end, -(days * 24) + 1)

  for (const location of LOCATIONS) {
    const rand = mulberry32(DEMO_SEED ^ hashString(location.id))
    const climate = climateOffsets(location.climate)

    for (let i = 0; i < days * 24; i += 1) {
      const date = addHours(start, i)
      const hour = date.getUTCHours()
      const day = date.getUTCDay()
      const dayOfYear = Math.floor(
        (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
          Date.UTC(date.getUTCFullYear(), 0, 0)) /
          86400000,
      )
      const weekend = day === 0 || day === 6
      const seasonal = Math.sin(((dayOfYear - 20) / 365) * Math.PI * 2)
      const noise = (rand() - 0.5) * 2

      const temperatureC =
        16 +
        climate.temp +
        seasonal * 8 +
        Math.sin(((hour - 8) / 24) * Math.PI * 2) * 5.4 +
        noise * 0.8

      const cloudCoverPct = clamp(
        38 + climate.cloud + Math.sin(dayOfYear / 9 + hour / 7) * 18 + (rand() - 0.5) * 16,
        2,
        98,
      )
      const humidityPct = clamp(52 + climate.humidity + cloudCoverPct * 0.18 + noise * 4, 18, 96)
      const windSpeedMs = clamp(3.2 * climate.wind + rand() * 3.4 + Math.abs(seasonal) * 0.8, 0.4, 16)
      const sun = daylightFactor(hour + date.getUTCMinutes() / 60, dayOfYear, location.latitude)
      const solarRadiationWm2 = Math.max(0, sun * 980 * climate.irradiance * (1 - cloudCoverPct / 140))

      const morning = Math.exp(-((hour - 8) ** 2) / 10)
      const evening = Math.exp(-((hour - 19) ** 2) / 12)
      const overnight = hour < 5 || hour > 22 ? 0.72 : 1
      const weekdayFactor = weekend ? 0.86 : 1
      const cooling = Math.max(0, temperatureC - 24) * 3.4
      const heating = Math.max(0, 12 - temperatureC) * 2.6
      const demandMw = clamp(
        location.peakDemandMw *
          (0.46 + morning * 0.18 + evening * 0.28) *
          overnight *
          weekdayFactor *
          (1 + seasonal * 0.04) +
          cooling +
          heating +
          noise * 6,
        location.peakDemandMw * 0.32,
        location.peakDemandMw * 1.08,
      )

      const solarMw = clamp(
        location.solarCapacityMw * sun * climate.irradiance * (1 - cloudCoverPct / 125) * (0.92 + rand() * 0.08),
        0,
        location.solarCapacityMw,
      )

      records.push({
        timestamp: date.toISOString(),
        locationId: location.id,
        demandMw: Number(demandMw.toFixed(2)),
        solarMw: Number(solarMw.toFixed(2)),
        temperatureC: Number(temperatureC.toFixed(2)),
        cloudCoverPct: Number(cloudCoverPct.toFixed(1)),
        humidityPct: Number(humidityPct.toFixed(1)),
        solarRadiationWm2: Number(solarRadiationWm2.toFixed(1)),
        windSpeedMs: Number(windSpeedMs.toFixed(2)),
        source: 'demo',
      })
    }
  }

  return records.sort((a, b) => a.timestamp.localeCompare(b.timestamp) || a.locationId.localeCompare(b.locationId))
}

export function recordsToCsv(records: EnergyRecord[]): string {
  const header =
    'timestamp,locationId,demandMw,solarMw,temperatureC,cloudCoverPct,humidityPct,solarRadiationWm2,windSpeedMs'
  const rows = records.map((record) =>
    [
      record.timestamp,
      record.locationId,
      record.demandMw,
      record.solarMw,
      record.temperatureC,
      record.cloudCoverPct,
      record.humidityPct,
      record.solarRadiationWm2,
      record.windSpeedMs,
    ].join(','),
  )
  return [header, ...rows].join('\n')
}
