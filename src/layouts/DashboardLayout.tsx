import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, Menu, Moon, Sun, X } from 'lucide-react'
import { format } from 'date-fns'
import { DASHBOARD_NAV } from '../constants/nav'
import { LOCATIONS } from '../constants/locations'
import { useSolarisStore } from '../store/useSolarisStore'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import type { TimeRangeKey } from '../types/energy'

export function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const navigate = useNavigate()
  const settings = useSolarisStore((state) => state.settings)
  const session = useSolarisStore((state) => state.session)
  const notifications = useSolarisStore((state) => state.notifications)
  const setLocation = useSolarisStore((state) => state.setLocation)
  const setTimeRange = useSolarisStore((state) => state.setTimeRange)
  const setSettings = useSolarisStore((state) => state.setSettings)
  const markNotificationsRead = useSolarisStore((state) => state.markNotificationsRead)
  const logout = useSolarisStore((state) => state.logout)
  const unread = notifications.filter((item) => !item.read).length

  return (
    <div className="min-h-screen bg-bg text-text">
      <div className="flex min-h-screen">
        <aside
          className={`no-print fixed inset-y-0 left-0 z-40 w-72 border-r border-white/5 bg-bg-secondary/95 p-5 backdrop-blur-xl transition md:static md:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-8 flex items-center justify-between">
            <NavLink to="/" className="font-display text-xl font-semibold">
              SOLARIS
            </NavLink>
            <button type="button" className="md:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar">
              <X size={18} />
            </button>
          </div>
          <nav className="flex flex-col gap-1">
            {DASHBOARD_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/app'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm transition ${
                      isActive ? 'bg-cyan/10 text-cyan' : 'text-muted hover:bg-white/5 hover:text-text'
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-0 z-30 border-b border-white/5 bg-bg/80 px-4 py-3 backdrop-blur-xl md:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="rounded-xl border border-white/10 p-2 md:hidden" onClick={() => setOpen(true)} aria-label="Open sidebar">
                <Menu size={18} />
              </button>
              <div className="mr-auto">
                <p className="text-sm text-muted">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge tone="orange">Demo data</Badge>
                  <Badge tone="muted">Simulated weather</Badge>
                </div>
              </div>
              <Select
                label="Location"
                value={settings.locationId}
                onChange={(event) => setLocation(event.target.value)}
                options={LOCATIONS.map((location) => ({ value: location.id, label: location.name }))}
              />
              <Select
                label="Range"
                value={settings.timeRange}
                onChange={(event) => setTimeRange(event.target.value as TimeRangeKey)}
                options={[
                  { value: '24h', label: '24 hours' },
                  { value: '7d', label: '7 days' },
                  { value: '30d', label: '30 days' },
                  { value: '90d', label: '90 days' },
                ]}
              />
              <button
                type="button"
                className="relative rounded-xl border border-white/10 p-2"
                onClick={() => {
                  setNotesOpen((value) => !value)
                  markNotificationsRead()
                }}
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unread > 0 ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-solar" /> : null}
              </button>
              <button
                type="button"
                className="rounded-xl border border-white/10 p-2"
                onClick={() => setSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
                aria-label="Toggle theme"
              >
                {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                type="button"
                className="rounded-full border border-white/10 px-3 py-2 text-sm"
                onClick={() => {
                  if (session) {
                    logout()
                    navigate('/')
                  } else {
                    navigate('/login')
                  }
                }}
              >
                {session ? session.name : 'Sign in'}
              </button>
            </div>
            {notesOpen ? (
              <div className="mt-3 rounded-2xl border border-white/10 bg-card p-4">
                {notifications.map((item) => (
                  <div key={item.id} className="border-b border-white/5 py-2 last:border-0">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted">{item.body}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </header>
          <main className="flex-1 px-4 py-6 md:px-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
