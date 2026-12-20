import { format, parseISO } from 'date-fns'
import type { EnergyRecord, SeriesKind } from '../types/energy'
import type { TimePoint } from '../types/forecast'
import { mean } from '../utils/format'

export function filterLocation(records: EnergyRecord[], locationId: string): EnergyRecord[] {
  return records
    .filter((record) => record.locationId === locationId)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
}

export function seriesFromRecords(records: EnergyRecord[], kind: SeriesKind): TimePoint[] {
  return records.map((record) => ({
    timestamp: record.timestamp,
    value: kind === 'demand' ? record.demandMw : record.solarMw,
  }))
}

export function aggregateDaily(records: EnergyRecord[], kind: SeriesKind): TimePoint[] {
  const buckets = new Map<string, number[]>()
  for (const record of records) {
    const key = format(parseISO(record.timestamp), 'yyyy-MM-dd')
    const list = buckets.get(key) ?? []
    list.push(kind === 'demand' ? record.demandMw : record.solarMw)
    buckets.set(key, list)
  }
  return [...buckets.entries()].map(([day, values]) => ({
    timestamp: `${day}T12:00:00.000Z`,
    value: kind === 'solar' ? values.reduce((sum, value) => sum + value, 0) : mean(values),
  }))
}

export function latestRecord(records: EnergyRecord[]): EnergyRecord | undefined {
  return records[records.length - 1]
}

export function previousWindow(records: EnergyRecord[], hours: number): EnergyRecord[] {
  if (records.length <= hours) return records.slice(0, Math.max(1, Math.floor(records.length / 2)))
  return records.slice(-hours * 2, -hours)
}

export function carbonAvoidedKg(solarMwh: number): number {
  return solarMwh * 420
}

export function renewableShare(demandMw: number, solarMw: number): number {
  if (demandMw <= 0) return 0
  return Math.min(100, (solarMw / demandMw) * 100)
}
