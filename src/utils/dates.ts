import { addHours, format, parseISO, startOfHour } from 'date-fns'
import type { TimeRangeKey } from '../types/energy'
import { TIME_RANGE_HOURS } from '../constants/theme'

export function toIsoHour(date: Date): string {
  return startOfHour(date).toISOString()
}

export function formatStamp(iso: string, pattern = 'MMM d, HH:mm'): string {
  return format(parseISO(iso), pattern)
}

export function formatDay(iso: string): string {
  return format(parseISO(iso), 'MMM d')
}

export function rangeHours(range: TimeRangeKey): number {
  return TIME_RANGE_HOURS[range]
}

export function sliceByRange<T extends { timestamp: string }>(
  records: T[],
  range: TimeRangeKey,
  endIso?: string,
): T[] {
  if (records.length === 0) return []
  const hours = rangeHours(range)
  const end = endIso ? parseISO(endIso).getTime() : parseISO(records[records.length - 1].timestamp).getTime()
  const start = end - hours * 60 * 60 * 1000
  return records.filter((record) => {
    const time = parseISO(record.timestamp).getTime()
    return time > start && time <= end
  })
}

export function addHoursIso(iso: string, hours: number): string {
  return addHours(parseISO(iso), hours).toISOString()
}
