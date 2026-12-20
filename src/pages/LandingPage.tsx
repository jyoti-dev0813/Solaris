import { lazy, Suspense, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BarChart3, Leaf, SunMedium, Zap } from 'lucide-react'
import { LandingNav } from '../components/layout/LandingNav'
import { Particles } from '../components/landing/Particles'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useLocationRecords, useOverviewMetrics, useSeries } from '../hooks/useEnergyData'
import { formatNumber } from '../utils/format'
import { accuracyFromMape, runForecast } from '../forecasting/engine'
import { useSolarisStore } from '../store/useSolarisStore'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { renewableShare } from '../data/aggregations'

const LandingScene = lazy(() => import('../scenes/LandingScene'))

export function LandingPage() {
  const metrics = useOverviewMetrics()
  const { latest } = useLocationRecords()
  const demand = useSeries('demand')
  const model = useSolarisStore((state) => state.settings.forecastModel)
  const forecast = useMemo(
    () => (demand.full.length > 24 ? runForecast(demand.full.slice(-240), model, 'demand', 24) : null),
    [demand.full, model],
  )
  const accuracy = forecast ? accuracyFromMape(forecast.metrics.mape) : 0

  const kpis = [
    { label: 'Current Energy Demand', value: `${formatNumber(metrics.demandNow, 1)} MW` },
    { label: 'Solar Generation', value: `${formatNumber(metrics.solarNow, 1)} MW` },
    { label: 'Forecast Accuracy', value: `${formatNumber(accuracy, 1)}%` },
    { label: 'Renewable Energy Share', value: `${formatNumber(renewableShare(latest?.demandMw ?? 0, latest?.solarMw ?? 0), 1)}%` },
  ]

  return (
    <div className="relative min-h-screen bg-bg">
      <Particles />
      <LandingNav />
      <section id="overview" className="relative overflow-hidden">
        <div className="absolute inset-0 min-h-[88vh]">
          <ErrorBoundary>
            <Suspense fallback={<div className="h-full w-full bg-[#120c1c]" />}>
              <LandingScene />
            </Suspense>
          </ErrorBoundary>
        </div>
        <div className="hero-scene relative mx-auto grid min-h-[88vh] max-w-7xl items-center gap-8 px-4 py-16 md:px-6 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Badge>Cinematic energy intelligence</Badge>
            <h1 className="mt-5 max-w-xl text-5xl font-semibold leading-tight md:text-7xl">Predict Tomorrow. Power Today.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
              Intelligent energy demand and solar generation forecasting for a smarter, more sustainable future.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app">
                <Button icon={<ArrowRight size={16} />}>Explore Platform</Button>
              </Link>
              <Link to="/app/analytics">
                <Button variant="secondary">View Live Analytics</Button>
              </Link>
            </div>
          </motion.div>
          <div className="grid gap-3 sm:grid-cols-2">
            {kpis.map((kpi, index) => (
              <motion.div key={kpi.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 * index }}>
                <Card>
                  <p className="text-xs uppercase tracking-[0.18em] text-muted">{kpi.label}</p>
                  <p className="mt-3 font-display text-3xl">{kpi.value}</p>
                  <p className="mt-2 text-xs text-solar">Synthetic demo values</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <h2 className="text-3xl md:text-4xl">Platform capabilities</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: Zap, title: 'Demand forecasting', body: 'Hourly to monthly load forecasts with confidence bands and peak detection.' },
            { icon: SunMedium, title: 'Solar forecasting', body: 'Generation curves, weather sensitivity, and interactive farm inspection.' },
            { icon: BarChart3, title: 'Operational analytics', body: 'Filterable trends, renewable share, and carbon savings from the same dataset.' },
          ].map((item) => (
            <Card key={item.title}>
              <item.icon className="text-cyan" />
              <h3 className="mt-4 text-xl">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="forecasting" className="mx-auto grid max-w-7xl gap-6 px-4 py-12 md:grid-cols-2 md:px-6">
        <Card>
          <Badge>Demand</Badge>
          <h2 className="mt-4 text-3xl">Energy demand forecasting</h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            Compare moving average, regression, exponential smoothing, and seasonal models against held-out history.
            Results describe this synthetic demo series only.
          </p>
        </Card>
        <Card>
          <Badge tone="orange">Solar</Badge>
          <h2 className="mt-4 text-3xl">Solar generation forecasting</h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            Daylight curves, cloud cover, and capacity utilization are generated from deterministic weather and irradiance patterns.
          </p>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <h2 className="text-3xl">How forecasting works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {['Ingest history', 'Select a model', 'Backtest on holdout', 'Publish the horizon'].map((step, index) => (
            <Card key={step}>
              <p className="text-cyan">0{index + 1}</p>
              <h3 className="mt-3 text-xl">{step}</h3>
            </Card>
          ))}
        </div>
      </section>

      <section id="analytics" className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <Card>
          <h2 className="text-3xl">Advanced analytics</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
            Slice demand, generation, weather, and renewable contribution by location and time range. Every KPI is computed from the active dataset.
          </p>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <Card>
          <Leaf className="text-success" />
          <h2 className="mt-4 text-3xl">Sustainability insights</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
            Carbon avoided is estimated from solar generation using a transparent 420 kg CO₂e per MWh factor for the demo.
          </p>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <Card className="text-center">
          <h2 className="text-4xl">Open the operations console</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted">Launch the dashboard to run forecasts, import CSVs, and export reports.</p>
          <div className="mt-6 flex justify-center">
            <Link to="/app">
              <Button>Launch Dashboard</Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  )
}
