import Papa from 'papaparse'
import { parseISO, isValid } from 'date-fns'
import { z } from 'zod'
import type { DataQualityReport, EnergyRecord, QualityIssue } from '../types/energy'

const numeric = z.coerce.number().finite()

const rowSchema = z.object({
  timestamp: z.string().min(1),
  locationId: z.string().min(1).optional(),
  demandMw: numeric.optional(),
  solarMw: numeric.optional(),
  temperatureC: numeric.optional(),
  cloudCoverPct: numeric.optional(),
  humidityPct: numeric.optional(),
  solarRadiationWm2: numeric.optional(),
  windSpeedMs: numeric.optional(),
})

export const ENERGY_CSV_TEMPLATE =
  'timestamp,locationId,demandMw,solarMw,temperatureC,cloudCoverPct,humidityPct,solarRadiationWm2,windSpeedMs\n2026-12-01T00:00:00.000Z,helios-valley,248.4,0,11.2,22,54,0,3.1\n'

export const DEMAND_CSV_TEMPLATE = 'timestamp,locationId,demandMw\n2026-12-01T00:00:00.000Z,helios-valley,248.4\n'

export const SOLAR_CSV_TEMPLATE = 'timestamp,locationId,solarMw\n2026-12-01T12:00:00.000Z,helios-valley,61.8\n'

function normalizeHeader(header: string): string {
  return header.trim().replace(/[\s_-]+/g, '').toLowerCase()
}

const HEADER_MAP: Record<string, string> = {
  timestamp: 'timestamp',
  time: 'timestamp',
  datetime: 'timestamp',
  date: 'timestamp',
  locationid: 'locationId',
  location: 'locationId',
  demandmw: 'demandMw',
  demand: 'demandMw',
  energyDemand: 'demandMw',
  energydemand: 'demandMw',
  consumption: 'demandMw',
  solarmw: 'solarMw',
  solar: 'solarMw',
  generation: 'solarMw',
  temperaturec: 'temperatureC',
  temperature: 'temperatureC',
  cloudcoverpct: 'cloudCoverPct',
  cloudcover: 'cloudCoverPct',
  cloud: 'cloudCoverPct',
  humiditypct: 'humidityPct',
  humidity: 'humidityPct',
  solarradiationwm2: 'solarRadiationWm2',
  solarradiation: 'solarRadiationWm2',
  radiation: 'solarRadiationWm2',
  windspeedms: 'windSpeedMs',
  windspeed: 'windSpeedMs',
  wind: 'windSpeedMs',
}

export interface ParsedCsvResult {
  records: EnergyRecord[]
  report: DataQualityReport
  headers: string[]
  preview: Record<string, string>[]
}

export function parseEnergyCsv(text: string, fallbackLocationId: string): ParsedCsvResult {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => HEADER_MAP[normalizeHeader(header)] ?? header.trim(),
  })

  const issues: QualityIssue[] = []
  const records: EnergyRecord[] = []
  const seen = new Set<string>()
  let missingValues = 0
  let duplicateRecords = 0
  let invalidTimestamps = 0
  let invalidTypes = 0

  parsed.data.forEach((raw, index) => {
    const row = index + 2
    const candidate = rowSchema.safeParse(raw)
    if (!candidate.success) {
      invalidTypes += 1
      issues.push({
        type: 'invalid-type',
        row,
        message: candidate.error.issues[0]?.message ?? 'Invalid row types',
      })
      return
    }

    const timestamp = candidate.data.timestamp
    const date = parseISO(timestamp)
    if (!isValid(date) && Number.isNaN(Date.parse(timestamp))) {
      invalidTimestamps += 1
      issues.push({ type: 'invalid-timestamp', row, column: 'timestamp', message: `Invalid timestamp: ${timestamp}` })
      return
    }

    const iso = isValid(date) ? date.toISOString() : new Date(timestamp).toISOString()
    const locationId = candidate.data.locationId || fallbackLocationId
    const key = `${locationId}|${iso}`
    if (seen.has(key)) {
      duplicateRecords += 1
      issues.push({ type: 'duplicate', row, message: `Duplicate record for ${locationId} at ${iso}` })
      return
    }
    seen.add(key)

    const requiredMissing = ['demandMw', 'solarMw'].every((field) => raw[field] === undefined || raw[field] === '')
    if (requiredMissing) {
      missingValues += 1
      issues.push({ type: 'missing', row, message: 'Row is missing both demandMw and solarMw' })
      return
    }

    const demandMw = candidate.data.demandMw ?? 0
    const solarMw = candidate.data.solarMw ?? 0
    if (demandMw < 0 || solarMw < 0) {
      issues.push({ type: 'out-of-range', row, message: 'Demand and solar values must be non-negative' })
    }

    records.push({
      timestamp: iso,
      locationId,
      demandMw,
      solarMw,
      temperatureC: candidate.data.temperatureC ?? 18,
      cloudCoverPct: candidate.data.cloudCoverPct ?? 30,
      humidityPct: candidate.data.humidityPct ?? 50,
      solarRadiationWm2: candidate.data.solarRadiationWm2 ?? 0,
      windSpeedMs: candidate.data.windSpeedMs ?? 3,
      source: 'import',
    })
  })

  return {
    records: records.sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    headers: parsed.meta.fields ?? [],
    preview: parsed.data.slice(0, 12),
    report: {
      totalRows: parsed.data.length,
      validRows: records.length,
      missingValues,
      duplicateRecords,
      invalidTimestamps,
      invalidTypes,
      issues: issues.slice(0, 80),
    },
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
