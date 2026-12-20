export const CHART_COLORS = {
  cyan: '#00E5FF',
  blue: '#3478FF',
  purple: '#A855F7',
  orange: '#FF9B45',
  green: '#35D6A0',
  muted: '#8794AE',
  grid: 'rgba(135, 148, 174, 0.16)',
  band: 'rgba(0, 229, 255, 0.16)',
  actual: '#F5F7FF',
} as const

export const TIME_RANGE_HOURS: Record<'24h' | '7d' | '30d' | '90d', number> = {
  '24h': 24,
  '7d': 24 * 7,
  '30d': 24 * 30,
  '90d': 24 * 90,
}

export const DEMO_SEED = 20261220
export const DEMO_DAYS = 120
export const STORAGE_KEYS = {
  settings: 'solaris.settings.v1',
  session: 'solaris.session.v1',
  notifications: 'solaris.notifications.v1',
} as const
