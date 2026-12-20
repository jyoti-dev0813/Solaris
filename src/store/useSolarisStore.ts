import { create } from 'zustand'
import { DEFAULT_LOCATION_ID } from '../constants/locations'
import { STORAGE_KEYS } from '../constants/theme'
import { generateSyntheticDataset } from '../data/generateSynthetic'
import { parseEnergyCsv, type ParsedCsvResult } from '../data/csv'
import type {
  AppSettings,
  DataQualityReport,
  EnergyRecord,
  NotificationItem,
  SessionUser,
  TimeRangeKey,
  ForecastModelId,
} from '../types/energy'
import { idbGet, idbSet, readJson, writeJson } from '../utils/storage'

const DEFAULT_SETTINGS: AppSettings = {
  locationId: DEFAULT_LOCATION_ID,
  timeRange: '7d',
  forecastModel: 'seasonal',
  theme: 'dark',
  reducedMotion: false,
  notifications: true,
  compactCharts: false,
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Demo dataset loaded',
    body: '120 days of deterministic synthetic energy and weather records are available.',
    createdAt: new Date().toISOString(),
    read: false,
  },
  {
    id: 'n2',
    title: 'Simulated weather',
    body: 'Weather insights currently use labeled synthetic observations, not a live API.',
    createdAt: new Date().toISOString(),
    read: false,
  },
]

interface SolarisState {
  ready: boolean
  records: EnergyRecord[]
  settings: AppSettings
  session: SessionUser | null
  notifications: NotificationItem[]
  quality: DataQualityReport | null
  lastImport: ParsedCsvResult | null
  hydrate: () => Promise<void>
  setSettings: (patch: Partial<AppSettings>) => void
  setLocation: (locationId: string) => void
  setTimeRange: (timeRange: TimeRangeKey) => void
  setForecastModel: (model: ForecastModelId) => void
  login: (email: string, password: string) => boolean
  logout: () => void
  resetDemoData: () => Promise<void>
  importCsv: (text: string) => Promise<ParsedCsvResult>
  markNotificationsRead: () => void
}

function applyTheme(theme: AppSettings['theme']) {
  document.documentElement.classList.toggle('light', theme === 'light')
}

export const useSolarisStore = create<SolarisState>((set, get) => ({
  ready: false,
  records: [],
  settings: DEFAULT_SETTINGS,
  session: null,
  notifications: DEFAULT_NOTIFICATIONS,
  quality: null,
  lastImport: null,

  hydrate: async () => {
    const settings = { ...DEFAULT_SETTINGS, ...readJson<Partial<AppSettings>>(STORAGE_KEYS.settings, {}) }
    const session = readJson<SessionUser | null>(STORAGE_KEYS.session, null)
    const notifications = readJson<NotificationItem[]>(STORAGE_KEYS.notifications, DEFAULT_NOTIFICATIONS)
    applyTheme(settings.theme)

    let records: EnergyRecord[] = []
    try {
      const stored = await Promise.race([
        idbGet<EnergyRecord[]>('records'),
        new Promise<undefined>((resolve) => {
          window.setTimeout(() => resolve(undefined), 2500)
        }),
      ])
      records = stored ?? []
      if (records.length === 0) {
        records = generateSyntheticDataset()
        void idbSet('records', records)
      }
    } catch {
      records = generateSyntheticDataset()
    }

    set({ ready: true, records, settings, session, notifications })
  },

  setSettings: (patch) => {
    const settings = { ...get().settings, ...patch }
    writeJson(STORAGE_KEYS.settings, settings)
    applyTheme(settings.theme)
    set({ settings })
  },

  setLocation: (locationId) => get().setSettings({ locationId }),
  setTimeRange: (timeRange) => get().setSettings({ timeRange }),
  setForecastModel: (forecastModel) => get().setSettings({ forecastModel }),

  login: (email, password) => {
    if (!email.includes('@') || password.length < 4) return false
    const session: SessionUser = {
      name: email.split('@')[0] || 'Operator',
      email,
      role: 'Grid Analyst',
    }
    writeJson(STORAGE_KEYS.session, session)
    set({ session })
    return true
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.session)
    set({ session: null })
  },

  resetDemoData: async () => {
    const records = generateSyntheticDataset()
    await idbSet('records', records)
    set({ records, quality: null, lastImport: null })
  },

  importCsv: async (text) => {
    const parsed = parseEnergyCsv(text, get().settings.locationId)
    if (parsed.records.length === 0) {
      set({ lastImport: parsed, quality: parsed.report })
      return parsed
    }

    const incomingKeys = new Set(parsed.records.map((record) => `${record.locationId}|${record.timestamp}`))
    const retained = get().records.filter((record) => !incomingKeys.has(`${record.locationId}|${record.timestamp}`))
    const records = [...retained, ...parsed.records].sort(
      (a, b) => a.timestamp.localeCompare(b.timestamp) || a.locationId.localeCompare(b.locationId),
    )
    await idbSet('records', records)
    set({ records, lastImport: parsed, quality: parsed.report })
    return parsed
  },

  markNotificationsRead: () => {
    const notifications = get().notifications.map((item) => ({ ...item, read: true }))
    writeJson(STORAGE_KEYS.notifications, notifications)
    set({ notifications })
  },
}))
