import { lazy, Suspense, useMemo, useState } from 'react'
import { ForecastChart } from '../../components/charts/ForecastChart'
import { SeriesChart } from '../../components/charts/SeriesChart'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { CHART_COLORS } from '../../constants/theme'
import { getLocation } from '../../constants/locations'
import { aggregateDaily } from '../../data/aggregations'
import { runForecast } from '../../forecasting/engine'
import { useLocationRecords, useSeries } from '../../hooks/useEnergyData'
import { useSolarisStore } from '../../store/useSolarisStore'
import { formatNumber, mean } from '../../utils/format'
import { ErrorBoundary } from '../../components/ui/ErrorBoundary'

const SolarExplorerScene = lazy(() => import('../../scenes/SolarExplorerScene'))

export function SolarForecastPage() {
  const { ranged, latest, locationRecords } = useLocationRecords()
  const solar = useSeries('solar')
  const model = useSolarisStore((state) => state.settings.forecastModel)
  const locationId = useSolarisStore((state) => state.settings.locationId)
  const location = getLocation(locationId)
  const [selected, setSelected] = useState<number | null>(null)

  const forecast = useMemo(
    () => (solar.full.length > 48 ? runForecast(solar.full.slice(-336), model, 'solar', 24) : null),
    [solar.full, model],
  )
  const daily = useMemo(() => aggregateDaily(locationRecords, 'solar'), [locationRecords])
  const peak = ranged.reduce((max, record) => Math.max(max, record.solarMw), 0)
  const utilization = location.solarCapacityMw ? (mean(ranged.map((record) => record.solarMw)) / location.solarCapacityMw) * 100 : 0
  const daylight = ranged.filter((record) => record.solarRadiationWm2 > 20)
  const sunrise = daylight[0]?.timestamp
  const sunset = daylight[daylight.length - 1]?.timestamp
  const efficiency = latest && latest.solarRadiationWm2 > 0 ? (latest.solarMw / location.solarCapacityMw) * 100 : 0

  return (
    <div>
      <PageHeader
        eyebrow="Solar"
        title="Solar generation forecast"
        description="Predicted and historical solar output, weather sensitivity, and an interactive farm view."
      />
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <p className="text-sm text-muted">Peak solar</p>
          <p className="mt-2 text-3xl">{formatNumber(peak)} MW</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Capacity utilization</p>
          <p className="mt-2 text-3xl">{formatNumber(utilization)}%</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Sunrise / sunset window</p>
          <p className="mt-2 text-sm">{sunrise ? new Date(sunrise).toUTCString().slice(17, 22) : '—'} – {sunset ? new Date(sunset).toUTCString().slice(17, 22) : '—'} UTC</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Current efficiency</p>
          <p className="mt-2 text-3xl">{formatNumber(efficiency)}%</p>
        </Card>
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl">Solar generation vs time</h2>
          {forecast ? <ForecastChart history={solar.ranged} forecast={forecast.forecast} /> : null}
        </Card>
        <Card>
          <h2 className="mb-4 text-xl">Weather impact on generation</h2>
          <SeriesChart
            data={ranged.map((record) => ({
              timestamp: record.timestamp,
              solar: record.solarMw,
              clouds: record.cloudCoverPct,
            }))}
            lines={[
              { key: 'solar', name: 'Solar MW', color: CHART_COLORS.orange },
              { key: 'clouds', name: 'Cloud cover %', color: CHART_COLORS.purple },
            ]}
          />
        </Card>
      </div>
      <Card className="mt-6">
        <h2 className="mb-4 text-xl">Daily solar production</h2>
        <SeriesChart
          data={daily.slice(-30).map((point) => ({ timestamp: point.timestamp, solar: point.value }))}
          lines={[{ key: 'solar', name: 'Daily MWh-equivalent sum', color: CHART_COLORS.orange }]}
        />
      </Card>
      <Card className="mt-6">
        <h2 className="mb-2 text-xl">Interactive solar farm</h2>
        <p className="mb-4 text-sm text-muted">Orbit the installation and select a panel to inspect its demo contribution.</p>
        <div className="h-[420px] overflow-hidden rounded-2xl">
          <ErrorBoundary>
            <Suspense fallback={<div className="grid h-full place-items-center text-muted">Loading 3D farm…</div>}>
              <SolarExplorerScene selectedId={selected} onSelect={setSelected} />
            </Suspense>
          </ErrorBoundary>
        </div>
        {selected !== null ? (
          <p className="mt-4 text-sm">
            Panel {selected + 1}: estimated share {formatNumber((latest?.solarMw ?? 0) / Math.max(1, 140), 3)} MW of current site output.
          </p>
        ) : null}
      </Card>
    </div>
  )
}
