import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ForecastChart } from '../../components/charts/ForecastChart'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { CHART_COLORS } from '../../constants/theme'
import { FORECAST_MODELS, getModel } from '../../constants/models'
import { backtest, compareModels } from '../../forecasting/engine'
import { useSeries } from '../../hooks/useEnergyData'
import { useSolarisStore } from '../../store/useSolarisStore'
import type { ForecastModelId, SeriesKind } from '../../types/energy'
import { formatNumber } from '../../utils/format'

export function ModelPerformancePage() {
  const demand = useSeries('demand')
  const solar = useSeries('solar')
  const model = useSolarisStore((state) => state.settings.forecastModel)
  const setForecastModel = useSolarisStore((state) => state.setForecastModel)
  const [series, setSeries] = useState<SeriesKind>('demand')
  const [ran, setRan] = useState(false)

  const history = (series === 'demand' ? demand.full : solar.full).slice(-720)
  const comparison = useMemo(() => (history.length > 80 ? compareModels(history, series) : []), [history, series])
  const result = useMemo(
    () => (ran && history.length > 80 ? backtest(history, model, series) : null),
    [ran, history, model, series],
  )

  return (
    <div>
      <PageHeader
        eyebrow="Models"
        title="Model performance and backtesting"
        description="Compare statistical methods on held-out synthetic history. These scores are not real-world accuracy claims."
        actions={
          <>
            <Select
              label="Series"
              value={series}
              onChange={(event) => setSeries(event.target.value as SeriesKind)}
              options={[
                { value: 'demand', label: 'Demand' },
                { value: 'solar', label: 'Solar' },
              ]}
            />
            <Select
              label="Model"
              value={model}
              onChange={(event) => setForecastModel(event.target.value as ForecastModelId)}
              options={FORECAST_MODELS.map((item) => ({ value: item.id, label: item.name }))}
            />
            <Button onClick={() => setRan(true)}>Run backtest</Button>
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {comparison.map((item) => (
          <Card key={item.modelId}>
            <h3 className="text-lg">{item.modelName}</h3>
            <p className="mt-3 text-sm text-muted">MAE {formatNumber(item.metrics.mae, 2)}</p>
            <p className="text-sm text-muted">RMSE {formatNumber(item.metrics.rmse, 2)}</p>
            <p className="text-sm text-muted">MAPE {formatNumber(item.metrics.mape, 2)}%</p>
            <p className="mt-3 text-xs leading-5 text-muted">{item.limitations}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="mb-4 text-xl">MAPE comparison</h2>
        <div className="h-[280px]">
          <ResponsiveContainer>
            <BarChart data={comparison.map((item) => ({ name: item.modelName, mape: item.metrics.mape }))}>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis dataKey="name" stroke={CHART_COLORS.muted} />
              <YAxis stroke={CHART_COLORS.muted} />
              <Tooltip />
              <Bar dataKey="mape" fill={CHART_COLORS.purple} radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      {result ? (
        <Card className="mt-6">
          <h2 className="mb-2 text-xl">Backtest: {getModel(model).name}</h2>
          <p className="mb-4 text-sm text-muted">
            Train {result.trainSize} points, test {result.testSize} points. MAE {formatNumber(result.metrics.mae, 2)}, RMSE{' '}
            {formatNumber(result.metrics.rmse, 2)}, MAPE {formatNumber(result.metrics.mape, 2)}%.
          </p>
          <ForecastChart
            history={history.slice(0, result.trainSize).map((point) => ({ timestamp: point.timestamp, value: point.value }))}
            forecast={result.points}
          />
        </Card>
      ) : null}
    </div>
  )
}
