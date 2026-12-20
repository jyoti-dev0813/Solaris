import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from './layouts/DashboardLayout'
import { AboutPage } from './pages/AboutPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { AnalyticsPage } from './pages/dashboard/AnalyticsPage'
import { DataManagementPage } from './pages/dashboard/DataManagementPage'
import { DemandForecastPage } from './pages/dashboard/DemandForecastPage'
import { ModelPerformancePage } from './pages/dashboard/ModelPerformancePage'
import { OverviewPage } from './pages/dashboard/OverviewPage'
import { ReportsPage } from './pages/dashboard/ReportsPage'
import { SettingsPage } from './pages/dashboard/SettingsPage'
import { SolarForecastPage } from './pages/dashboard/SolarForecastPage'
import { WeatherPage } from './pages/dashboard/WeatherPage'
import { useSolarisStore } from './store/useSolarisStore'

export default function App() {
  const ready = useSolarisStore((state) => state.ready)
  const hydrate = useSolarisStore((state) => state.hydrate)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg text-muted">
        <div className="text-center">
          <p className="font-display text-2xl text-text">SOLARIS</p>
          <p className="mt-2 text-sm">Loading energy intelligence workspace…</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="demand" element={<DemandForecastPage />} />
        <Route path="solar" element={<SolarForecastPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="weather" element={<WeatherPage />} />
        <Route path="models" element={<ModelPerformancePage />} />
        <Route path="data" element={<DataManagementPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
