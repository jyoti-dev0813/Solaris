import { writeFileSync } from 'node:fs'

function mulberry32(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261220)
const rows = ['timestamp,locationId,demandMw,solarMw,temperatureC,cloudCoverPct,humidityPct,solarRadiationWm2,windSpeedMs']
const end = Date.parse('2026-12-20T12:00:00.000Z')
const hours = 90 * 24

for (let i = 0; i < hours; i += 1) {
  const date = new Date(end - (hours - 1 - i) * 3600000)
  const hour = date.getUTCHours()
  const day = date.getUTCDay()
  const weekend = day === 0 || day === 6
  const sun = hour >= 7 && hour <= 17 ? Math.sin(((hour - 7) / 10) * Math.PI) : 0
  const cloud = 20 + rand() * 40
  const demand = 180 + Math.sin(((hour - 8) / 24) * Math.PI * 2) * 40 + (weekend ? -18 : 12) + (rand() - 0.5) * 8
  const solar = Math.max(0, 86 * sun * (1 - cloud / 125))
  rows.push(
    [
      date.toISOString(),
      'helios-valley',
      demand.toFixed(2),
      solar.toFixed(2),
      (14 + Math.sin(((hour - 8) / 24) * Math.PI * 2) * 5).toFixed(2),
      cloud.toFixed(1),
      (48 + rand() * 20).toFixed(1),
      (sun * 900 * (1 - cloud / 140)).toFixed(1),
      (2 + rand() * 4).toFixed(2),
    ].join(','),
  )
}

writeFileSync(new URL('../public/samples/solaris-sample-90d.csv', import.meta.url), rows.join('\n'))
