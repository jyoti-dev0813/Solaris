import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { SeriesChart } from '../../components/charts/SeriesChart'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { CHART_COLORS } from '../../constants/theme'
import { useLocationRecords } from '../../hooks/useEnergyData'
import { formatNumber, mean } from '../../utils/format'

export function AnalyticsPage() {
  const { ranged } = useLocationRecords()
  const [source, setSource] = useState<'all' | 'demand' | 'solar'>('all')

  const hourly = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, hour) => ({ hour: `${hour}:00`, demand: 0, count: 0 }))
    ranged.forEach((record) => {
      const hour = new Date(record.timestamp).getUTCHours()
      buckets[hour].demand += record.demandMw
      buckets[hour].count += 1
    })
    return buckets.map((bucket) => ({ hour: bucket.hour, demand: bucket.count ? bucket.demand / bucket.count : 0 }))
  }, [ranged])

  const renewable = mean(ranged.map((record) => record.solarMw))
  const demand = mean(ranged.map((record) => record.demandMw))
  const pie = [
    { name: 'Renewable', value: renewable, color: CHART_COLORS.green },
    { name: 'Non-renewable', value: Math.max(0, demand - renewable), color: CHART_COLORS.purple },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="Advanced energy analytics"
        description="Demand and generation trends, load shape, renewable mix, and carbon savings."
        actions={
          <Select
            label="Energy source"
            value={source}
            onChange={(event) => setSource(event.target.value as typeof source)}
            options={[
              { value: 'all', label: 'All sources' },
              { value: 'demand', label: 'Demand' },
              { value: 'solar', label: 'Solar' },
            ]}
          />
        }
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl">Demand and generation trends</h2>
          <SeriesChart
            data={ranged.map((record) => ({
              timestamp: record.timestamp,
              demand: source === 'solar' ? 0 : record.demandMw,
              solar: source === 'demand' ? 0 : record.solarMw,
            }))}
            lines={[
              { key: 'demand', name: 'Demand', color: CHART_COLORS.cyan },
              { key: 'solar', name: 'Solar', color: CHART_COLORS.orange },
            ]}
          />
        </Card>
        <Card>
          <h2 className="mb-4 text-xl">Renewable vs non-renewable</h2>
          <div className="h-[320px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110}>
                  {pie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl">Peak load profile</h2>
          <div className="h-[300px]">
            <ResponsiveContainer>
              <BarChart data={hourly}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="hour" stroke={CHART_COLORS.muted} />
                <YAxis stroke={CHART_COLORS.muted} />
                <Tooltip />
                <Bar dataKey="demand" fill={CHART_COLORS.cyan} radius={[8, 8, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="text-xl">Efficiency and carbon</h2>
          <p className="mt-4 text-sm text-muted">Average demand</p>
          <p className="text-3xl">{formatNumber(demand)} MW</p>
          <p className="mt-4 text-sm text-muted">Average solar</p>
          <p className="text-3xl">{formatNumber(renewable)} MW</p>
          <p className="mt-4 text-sm text-muted">Carbon avoided in range</p>
          <p className="text-3xl">{formatNumber(ranged.reduce((sum, record) => sum + record.solarMw, 0) * 420, 0)} kg</p>
        </Card>
      </div>
    </div>
  )
}
