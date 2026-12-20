import { SeriesChart } from '../../components/charts/SeriesChart'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Badge } from '../../components/ui/Badge'
import { CHART_COLORS } from '../../constants/theme'
import { toWeatherSnapshot } from '../../data/weather'
import { useLocationRecords } from '../../hooks/useEnergyData'
import { formatNumber } from '../../utils/format'

export function WeatherPage() {
  const { ranged, latest } = useLocationRecords()
  const weather = latest ? toWeatherSnapshot(latest) : null

  return (
    <div>
      <PageHeader
        eyebrow="Weather"
        title="Weather insights"
        description="Simulated temperature, cloud cover, radiation, humidity, and wind, with solar impact context."
      />
      <Badge tone="orange">Simulated weather data — not a live API</Badge>
      <div className="mt-6 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        {[
          ['Temperature', `${formatNumber(weather?.temperatureC ?? 0)} °C`],
          ['Cloud coverage', `${formatNumber(weather?.cloudCoverPct ?? 0)}%`],
          ['Solar radiation', `${formatNumber(weather?.solarRadiationWm2 ?? 0, 0)} W/m²`],
          ['Humidity', `${formatNumber(weather?.humidityPct ?? 0)}%`],
          ['Wind speed', `${formatNumber(weather?.windSpeedMs ?? 0)} m/s`],
          ['Condition', weather?.condition ?? '—'],
        ].map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-2xl">{value}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="mb-4 text-xl">Weather variables vs solar generation</h2>
        <SeriesChart
          data={ranged.map((record) => ({
            timestamp: record.timestamp,
            solar: record.solarMw,
            radiation: record.solarRadiationWm2 / 20,
            clouds: record.cloudCoverPct,
          }))}
          lines={[
            { key: 'solar', name: 'Solar MW', color: CHART_COLORS.orange },
            { key: 'radiation', name: 'Radiation / 20', color: CHART_COLORS.cyan },
            { key: 'clouds', name: 'Cloud cover %', color: CHART_COLORS.purple },
          ]}
        />
      </Card>
      <Card className="mt-6">
        <h2 className="text-xl">How weather affects generation</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Higher cloud cover reduces irradiance and therefore solar output. Temperature and humidity are shown for
          operational context. The weather provider interface is isolated so a free API can replace the synthetic source later.
        </p>
      </Card>
    </div>
  )
}
