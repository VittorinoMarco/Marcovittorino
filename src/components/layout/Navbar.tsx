import { Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useMenu } from '@/hooks/useMenu'

const links = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/contatti', label: 'Contatti' },
]

export function Navbar() {
  const { open, toggle } = useMenu()
  const location = useLocation()

  return (
    <header className="fixed left-0 right-0 top-8 z-[150] px-6 md:px-10">
      <nav
        className="mx-auto flex max-w-[1400px] items-center justify-between rounded-full border border-border/80 bg-bg/70 px-5 py-3 backdrop-blur-md"
        aria-label="Principale"
      >
        <Link
          to="/"
          className="group relative font-serif text-xl tracking-tight text-text md:text-2xl"
          data-cursor-hover
        >
          Marco Vittorino
          <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
        </Link>

        <div className="hidden flex-1 items-center justify-center gap-8 lg:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`relative pl-3 text-sm font-medium uppercase tracking-[0.12em] transition-colors ${
                location.pathname === l.to ? 'text-text' : 'text-muted hover:text-text'
              }`}
              data-cursor-hover
            >
              {location.pathname === l.to && (
                <span className="absolute left-0 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-accent" />
              )}
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          <Link
            to="/contatti"
            className="hidden rounded-full border border-accent bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-text transition hover:bg-accent-light sm:inline-flex"
            data-cursor-hover
          >
            Parliamo
          </Link>
          <button
            type="button"
            onClick={toggle}
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs uppercase tracking-[0.2em] text-text transition hover:border-accent"
            aria-expanded={open}
            aria-label="Apri menu"
            data-cursor-hover
          >
            <Menu className="h-5 w-5 md:hidden" />
            <span className="hidden sm:inline">Menu</span>
            <span className="hidden h-px w-6 bg-current md:block" aria-hidden />
          </button>
        </div>
      </nav>
    </header>
  )
}
