import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { LANDING_LINKS } from '../../constants/nav'
import { Button } from '../ui/Button'

export function LandingNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/5 bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan/10 text-cyan">☀</span>
          <span>
            <span className="block font-display text-lg font-semibold tracking-wide">SOLARIS</span>
            <span className="block text-[11px] uppercase tracking-[0.22em] text-muted">Energy Intelligence</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          {LANDING_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-text">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="text-sm text-muted hover:text-text">
            Login
          </Link>
          <Link to="/app">
            <Button>Launch Dashboard</Button>
          </Link>
        </div>
        <button
          type="button"
          className="rounded-xl border border-white/10 p-2 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open ? (
        <div className="border-t border-white/5 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            {LANDING_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <Link to="/login">Login</Link>
            <Link to="/app">
              <Button className="w-full">Launch Dashboard</Button>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
