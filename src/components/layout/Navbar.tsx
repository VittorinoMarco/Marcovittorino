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
        className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto] items-center gap-x-4 rounded-full border border-border/80 bg-bg/70 py-3 pl-5 pr-4 backdrop-blur-md lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-5"
        aria-label="Principale"
      >
        <Link
          to="/"
          className="group relative justify-self-start font-serif text-xl leading-none tracking-tight text-text md:text-2xl"
          data-cursor-hover
        >
          Marco Vittorino
          <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
        </Link>

        <div className="hidden items-center justify-center gap-8 justify-self-center lg:flex">
          {links.map((l) => {
            const active = location.pathname === l.to
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`flex items-center gap-2 text-sm font-medium uppercase leading-none tracking-[0.12em] transition-colors ${
                  active ? 'text-text' : 'text-muted hover:text-text'
                }`}
                data-cursor-hover
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                    active ? 'bg-accent' : 'bg-transparent'
                  }`}
                  aria-hidden
                />
                {l.label}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center justify-end gap-3 justify-self-end md:gap-5">
          <Link
            to="/contatti"
            className="hidden rounded-full border border-accent bg-accent px-4 py-2 text-xs font-semibold uppercase leading-none tracking-wider text-text transition hover:bg-accent-light sm:inline-flex sm:items-center"
            data-cursor-hover
          >
            Parliamo
          </Link>
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs uppercase leading-none tracking-[0.2em] text-text transition hover:border-accent"
            aria-expanded={open}
            aria-label="Apri menu"
            data-cursor-hover
          >
            <Menu className="h-5 w-5 md:hidden" />
            <span className="hidden sm:inline">Menu</span>
            <span className="hidden h-px w-6 bg-current md:inline-block" aria-hidden />
          </button>
        </div>
      </nav>
    </header>
  )
}
