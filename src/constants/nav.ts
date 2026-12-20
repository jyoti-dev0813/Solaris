import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  CloudSun,
  Database,
  FileText,
  Gauge,
  LayoutDashboard,
  Settings,
  SunMedium,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const DASHBOARD_NAV: NavItem[] = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard },
  { to: '/app/demand', label: 'Demand Forecast', icon: Activity },
  { to: '/app/solar', label: 'Solar Forecast', icon: SunMedium },
  { to: '/app/analytics', label: 'Energy Analytics', icon: BarChart3 },
  { to: '/app/weather', label: 'Weather Insights', icon: CloudSun },
  { to: '/app/models', label: 'Model Performance', icon: Gauge },
  { to: '/app/data', label: 'Data Management', icon: Database },
  { to: '/app/reports', label: 'Reports', icon: FileText },
  { to: '/app/settings', label: 'Settings', icon: Settings },
]

export const LANDING_LINKS = [
  { href: '/#overview', label: 'Overview' },
  { href: '/#forecasting', label: 'Forecasting' },
  { href: '/#analytics', label: 'Analytics' },
  { href: '/about', label: 'About' },
]
