import type { LocationProfile } from '../types/energy'

export const LOCATIONS: LocationProfile[] = [
  {
    id: 'helios-valley',
    name: 'Helios Valley',
    region: 'Western Grid',
    latitude: 34.2,
    timezone: 'America/Los_Angeles',
    climate: 'temperate',
    solarCapacityMw: 86,
    peakDemandMw: 412,
  },
  {
    id: 'meridian-coast',
    name: 'Meridian Coast',
    region: 'Pacific Intertie',
    latitude: 37.6,
    timezone: 'America/Los_Angeles',
    climate: 'coastal',
    solarCapacityMw: 64,
    peakDemandMw: 358,
  },
  {
    id: 'solara-basin',
    name: 'Solara Basin',
    region: 'Desert Corridor',
    latitude: 33.4,
    timezone: 'America/Phoenix',
    climate: 'arid',
    solarCapacityMw: 128,
    peakDemandMw: 290,
  },
  {
    id: 'northline',
    name: 'Northline',
    region: 'Northern Interconnect',
    latitude: 47.6,
    timezone: 'America/Denver',
    climate: 'cool',
    solarCapacityMw: 42,
    peakDemandMw: 336,
  },
]

export const DEFAULT_LOCATION_ID = LOCATIONS[0].id

export function getLocation(id: string): LocationProfile {
  return LOCATIONS.find((location) => location.id === id) ?? LOCATIONS[0]
}
