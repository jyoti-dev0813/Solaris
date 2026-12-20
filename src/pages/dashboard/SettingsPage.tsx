import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { FORECAST_MODELS } from '../../constants/models'
import { useSolarisStore } from '../../store/useSolarisStore'
import type { ForecastModelId } from '../../types/energy'

export function SettingsPage() {
  const settings = useSolarisStore((state) => state.settings)
  const setSettings = useSolarisStore((state) => state.setSettings)
  const resetDemoData = useSolarisStore((state) => state.resetDemoData)

  return (
    <div>
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="These preferences persist in localStorage and survive a refresh."
      />
      <Card className="max-w-xl">
        <div className="flex flex-col gap-4">
          <Select
            label="Default forecast model"
            value={settings.forecastModel}
            onChange={(event) => setSettings({ forecastModel: event.target.value as ForecastModelId })}
            options={FORECAST_MODELS.map((model) => ({ value: model.id, label: model.name }))}
          />
          <Select
            label="Theme"
            value={settings.theme}
            onChange={(event) => setSettings({ theme: event.target.value as 'dark' | 'light' })}
            options={[
              { value: 'dark', label: 'Dark cinematic' },
              { value: 'light', label: 'Light operations' },
            ]}
          />
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(event) => setSettings({ reducedMotion: event.target.checked })}
            />
            Reduce motion
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(event) => setSettings({ notifications: event.target.checked })}
            />
            Enable notifications
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={settings.compactCharts}
              onChange={(event) => setSettings({ compactCharts: event.target.checked })}
            />
            Compact charts
          </label>
          <Button variant="danger" onClick={() => resetDemoData()}>
            Reset demo dataset
          </Button>
        </div>
      </Card>
    </div>
  )
}
