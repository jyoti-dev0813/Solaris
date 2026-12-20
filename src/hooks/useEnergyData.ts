import { useMemo } from 'react'
import { filterLocation, latestRecord, previousWindow, renewableShare, seriesFromRecords } from '../data/aggregations'
import { sliceByRange } from '../utils/dates'
import { mean } from '../utils/format'
import { useSolarisStore } from '../store/useSolarisStore'
import type { SeriesKind } from '../types/energy'

export function useLocationRecords() {
  const records = useSolarisStore((state) => state.records)
  const locationId = useSolarisStore((state) => state.settings.locationId)
  const timeRange = useSolarisStore((state) => state.settings.timeRange)

  return useMemo(() => {
    const locationRecords = filterLocation(records, locationId)
    const ranged = sliceByRange(locationRecords, timeRange)
    return { locationRecords, ranged, latest: latestRecord(locationRecords) }
  }, [records, locationId, timeRange])
}

export function useSeries(kind: SeriesKind) {
  const { locationRecords, ranged } = useLocationRecords()
  return useMemo(
    () => ({
      full: seriesFromRecords(locationRecords, kind),
      ranged: seriesFromRecords(ranged, kind),
    }),
    [locationRecords, ranged, kind],
  )
}

export function useOverviewMetrics() {
  const { locationRecords, ranged, latest } = useLocationRecords()
  const hours = Math.max(24, ranged.length)

  return useMemo(() => {
    const previous = previousWindow(locationRecords, hours)
    const demandNow = latest?.demandMw ?? 0
    const solarNow = latest?.solarMw ?? 0
    const peak = ranged.reduce((max, record) => Math.max(max, record.demandMw), 0)
    const prevPeak = previous.reduce((max, record) => Math.max(max, record.demandMw), 0)
    const solarAvg = mean(ranged.map((record) => record.solarMw))
    const share = mean(ranged.map((record) => renewableShare(record.demandMw, record.solarMw)))
    const prevShare = mean(previous.map((record) => renewableShare(record.demandMw, record.solarMw)))
    const solarMwh = ranged.reduce((sum, record) => sum + record.solarMw, 0)
    const prevSolarMwh = previous.reduce((sum, record) => sum + record.solarMw, 0)
    const sameHourYesterday = locationRecords[locationRecords.length - 25]
    const prevDemand = sameHourYesterday?.demandMw ?? previous[previous.length - 1]?.demandMw ?? demandNow
    const prevSolarNow = sameHourYesterday?.solarMw ?? solarNow

    return {
      demandNow,
      prevDemand,
      peak,
      prevPeak,
      solarNow,
      solarAvg,
      prevSolar: prevSolarNow,
      share,
      prevShare,
      carbonKg: solarMwh * 420,
      prevCarbonKg: prevSolarMwh * 420,
    }
  }, [locationRecords, ranged, latest, hours])
}
