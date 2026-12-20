import { useMemo, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { ForecastChart } from '../../components/charts/ForecastChart'
import { runForecast } from '../../forecasting/engine'
import { useSeries } from '../../hooks/useEnergyData'
import { useSolarisStore } from '../../store/useSolarisStore'
import { downloadForecastCsv, downloadForecastPdf } from '../../utils/reports'
import { formatNumber } from '../../utils/format'
import type { SeriesKind } from '../../types/energy'

export function ReportsPage() {
  const demand = useSeries('demand')
  const solar = useSeries('solar')
  const model = useSolarisStore((state) => state.settings.forecastModel)
  const [kind, setKind] = useState<SeriesKind | 'performance'>('demand')
  const [period, setPeriod] = useState('7d')

  const history = (kind === 'solar' ? solar.full : demand.full).slice(period === '24h' ? -24 : period === '30d' ? -720 : -168)
  const forecast = useMemo(
    () => (history.length > 24 ? runForecast(history, model, kind === 'solar' ? 'solar' : 'demand', 24) : null),
    [history, model, kind],
  )

  const title =
    kind === 'solar' ? 'Solar Forecast Report' : kind === 'performance' ? 'Model Performance Report' : 'Demand Forecast Report'

  return (
    <div>
      <PageHeader
        eyebrow="Reports"
        title="Report generation"
        description="Build demand, solar, or performance reports from the active dataset and export CSV or PDF."
        actions={
          <>
            <Select
              label="Report"
              value={kind}
              onChange={(event) => setKind(event.target.value as typeof kind)}
              options={[
                { value: 'demand', label: 'Demand forecast' },
                { value: 'solar', label: 'Solar forecast' },
                { value: 'performance', label: 'Performance' },
              ]}
            />
            <Select
              label="Period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              options={[
                { value: '24h', label: '24 hours' },
                { value: '7d', label: '7 days' },
                { value: '30d', label: '30 days' },
              ]}
            />
          </>
        }
      />
      <Card>
        <h2 className="text-xl">{title}</h2>
        <p className="mt-2 text-sm text-muted">
          Model {model}. MAE {formatNumber(forecast?.metrics.mae ?? 0, 2)}, RMSE {formatNumber(forecast?.metrics.rmse ?? 0, 2)}, MAPE{' '}
          {formatNumber(forecast?.metrics.mape ?? 0, 2)}%. Synthetic demo results only.
        </p>
        {forecast ? <ForecastChart history={history} forecast={forecast.forecast} /> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            onClick={() => forecast && downloadForecastCsv(`${kind}-forecast.csv`, forecast.forecast)}
            disabled={!forecast}
          >
            Export CSV
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              forecast &&
              downloadForecastPdf(
                title,
                [
                  `Model: ${model}`,
                  `MAE: ${formatNumber(forecast.metrics.mae, 2)}`,
                  `RMSE: ${formatNumber(forecast.metrics.rmse, 2)}`,
                  `MAPE: ${formatNumber(forecast.metrics.mape, 2)}%`,
                  'Demo synthetic data. Not operational guidance.',
                ],
                forecast.forecast,
              )
            }
            disabled={!forecast}
          >
            Download PDF
          </Button>
          <Button variant="ghost" onClick={() => window.print()}>
            Print report
          </Button>
        </div>
      </Card>
    </div>
  )
}
