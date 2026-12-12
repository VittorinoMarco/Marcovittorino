import { Menu } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CopyEmail } from '@/components/ui/CopyEmail'
import { useMenu } from '@/hooks/useMenu'
import { useScrollTo } from '@/hooks/useScrollTo'

const ANCHORS = [
  { id: 'servizi', label: 'Servizi' },
  { id: 'metodo', label: 'Metodo' },
  { id: 'lavori', label: 'Lavori' },
]

/** Header con pillole scure: leggibili su carta, su inchiostro e sul blu cobalto. */
export function Navbar() {
  const { open, toggle } = useMenu()
  const scrollTo = useScrollTo()

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-[150] px-4 md:top-5 md:px-8">
      <div className="mx-auto grid max-w-[1500px] grid-cols-[auto_1fr_auto] items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
        <Link
          to="/"
          onClick={(e) => scrollTo('top', e)}
          aria-label="Marco Vittorino, home"
          data-cursor-hover
          className="pointer-events-auto flex w-fit items-center gap-3 rounded-full bg-ink py-1.5 pl-1.5 pr-1.5 sm:pr-4 text-bg shadow-[0_8px_30px_-12px_rgba(8,11,20,0.6)] ring-1 ring-bg/10"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg font-mono text-[0.72rem] font-medium text-ink">
            MV
          </span>
          <span className="hidden text-[0.92rem] font-semibold sm:inline">Marco Vittorino</span>
        </Link>

        <nav
          aria-label="Principale"
          className="pointer-events-auto hidden items-center gap-1 justify-self-center rounded-full bg-ink p-1.5 text-bg shadow-[0_8px_30px_-12px_rgba(8,11,20,0.6)] ring-1 ring-bg/10 lg:flex"
        >
          {ANCHORS.map((a) => (
            <a
              key={a.id}
              href={`#${a.id}`}
              onClick={(e) => scrollTo(a.id, e)}
              data-cursor-hover
              className="rounded-full px-4 py-2 text-[0.9rem] font-semibold transition-colors hover:bg-bg hover:text-ink"
            >
              {a.label}
            </a>
          ))}
          <Link
            to="/portfolio"
            data-cursor-hover
            className="rounded-full px-4 py-2 text-[0.9rem] font-semibold transition-colors hover:bg-bg hover:text-ink"
          >
            Portfolio
          </Link>
          <Link
            to="/chi-sono"
            data-cursor-hover
            className="rounded-full px-4 py-2 text-[0.9rem] font-semibold transition-colors hover:bg-bg hover:text-ink"
          >
            Chi sono
          </Link>
        </nav>

        <div className="pointer-events-auto flex items-center justify-end gap-2 justify-self-end">
          <CopyEmail className="hidden items-center gap-3 rounded-full bg-ink py-1.5 pl-5 pr-1.5 text-[0.88rem] text-bg shadow-[0_8px_30px_-12px_rgba(8,11,20,0.6)] ring-1 ring-bg/10 xl:flex" />
          <Link
            to="/contatti"
            data-cursor-hover
            className="hidden rounded-full bg-ink px-5 py-3 text-[0.9rem] font-semibold text-bg ring-1 ring-bg/10 transition-colors hover:bg-bg hover:text-ink sm:inline-flex xl:hidden"
          >
            Scrivimi
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-label="Apri menu"
            data-cursor-hover
            className="flex h-12 items-center gap-2 rounded-full bg-ink px-4 text-[0.9rem] font-semibold text-bg ring-1 ring-bg/10 lg:hidden"
          >
            <Menu className="h-5 w-5" />
            Menu
          </button>
        </div>
      </div>
    </header>
  )
}
