import { useMemo } from 'react'
import { KpiCard } from '../../components/dashboard/KpiCard'
import { ForecastChart } from '../../components/charts/ForecastChart'
import { SeriesChart } from '../../components/charts/SeriesChart'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { CHART_COLORS } from '../../constants/theme'
import { accuracyFromMape, runForecast } from '../../forecasting/engine'
import { useLocationRecords, useOverviewMetrics, useSeries } from '../../hooks/useEnergyData'
import { useSolarisStore } from '../../store/useSolarisStore'
import type { KpiMetric } from '../../types/energy'

function change(current: number, previous: number): Pick<KpiMetric, 'changePct' | 'trend'> {
  if (previous === 0) return { changePct: 0, trend: 'flat' }
  const changePct = ((current - previous) / previous) * 100
  return { changePct, trend: changePct > 0.4 ? 'up' : changePct < -0.4 ? 'down' : 'flat' }
}

export function OverviewPage() {
  const metrics = useOverviewMetrics()
  const demand = useSeries('demand')
  const { ranged } = useLocationRecords()
  const model = useSolarisStore((state) => state.settings.forecastModel)
  const forecast = useMemo(
    () => (demand.full.length > 48 ? runForecast(demand.full.slice(-336), model, 'demand', 24) : null),
    [demand.full, model],
  )
  const accuracy = forecast ? accuracyFromMape(forecast.metrics.mape) : 0

  const cards: KpiMetric[] = [
    {
      id: 'demand',
      label: 'Current Energy Demand',
      value: metrics.demandNow,
      unit: 'MW',
      previous: metrics.prevDemand,
      tooltip: 'Latest hourly demand for the selected location, computed from the active dataset.',
      ...change(metrics.demandNow, metrics.prevDemand),
    },
    {
      id: 'peak',
      label: 'Predicted Peak Demand',
      value: forecast ? Math.max(...forecast.forecast.map((point) => point.predicted)) : metrics.peak,
      unit: 'MW',
      previous: metrics.prevPeak,
      tooltip: 'Highest predicted demand over the next 24 hours using the selected forecasting model.',
      ...change(forecast ? Math.max(...forecast.forecast.map((point) => point.predicted)) : metrics.peak, metrics.prevPeak),
    },
    {
      id: 'solar',
      label: 'Solar Generation',
      value: metrics.solarNow,
      unit: 'MW',
      previous: metrics.prevSolar,
      tooltip: 'Latest hourly solar generation for the selected site.',
      ...change(metrics.solarNow, metrics.prevSolar),
    },
    {
      id: 'share',
      label: 'Renewable Energy Contribution',
      value: metrics.share,
      unit: '%',
      previous: metrics.prevShare,
      tooltip: 'Average solar share of demand across the selected time range.',
      ...change(metrics.share, metrics.prevShare),
    },
    {
      id: 'accuracy',
      label: 'Forecast Accuracy',
      value: accuracy,
      unit: '%',
      previous: accuracy,
      tooltip: '100 minus MAPE on recent in-sample one-step checks. Synthetic demo metric only.',
      decimals: 1,
      changePct: 0,
      trend: 'flat',
    },
    {
      id: 'carbon',
      label: 'Carbon Emissions Avoided',
      value: metrics.carbonKg,
      unit: 'kg',
      previous: metrics.prevCarbonKg,
      tooltip: 'Estimated avoided emissions from solar generation in the selected range, using 420 kg/MWh.',
      decimals: 0,
      ...change(metrics.carbonKg, metrics.prevCarbonKg),
    },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Operations"
        title="Energy intelligence overview"
        description="Live demo KPIs, demand outlook, and solar contribution for the selected location and range."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <KpiCard key={card.id} metric={card} />
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl">Demand history and 24h forecast</h2>
          {forecast ? <ForecastChart history={demand.ranged} forecast={forecast.forecast} /> : null}
        </Card>
        <Card>
          <h2 className="mb-4 text-xl">Demand vs solar generation</h2>
          <SeriesChart
            data={ranged.map((record) => ({
              timestamp: record.timestamp,
              demand: record.demandMw,
              solar: record.solarMw,
            }))}
            lines={[
              { key: 'demand', name: 'Demand', color: CHART_COLORS.cyan },
              { key: 'solar', name: 'Solar', color: CHART_COLORS.orange },
            ]}
          />
        </Card>
      </div>
    </div>
  )
}
