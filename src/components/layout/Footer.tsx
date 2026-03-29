import { Link } from 'react-router-dom'
import { MagneticButton } from '@/components/ui/MagneticButton'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/contatti', label: 'Contatti' },
]

const external = [
  { label: 'Siti Web', href: 'https://siti.marcovittorino.com' },
  { label: 'ERP Cantine', href: 'https://erp.marcovittorino.com' },
  { label: 'Menu Veloci', href: 'https://menuveloci.it' },
]

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-gradient-to-br from-accent via-accent to-[#8e2a22] text-text">
      <div className="noise-overlay opacity-50" aria-hidden />
      <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-16 md:px-10">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Link to="/" className="font-serif text-3xl tracking-tight" data-cursor-hover>
              Marco Vittorino
            </Link>
            <div className="mt-6">
              <MagneticButton
                to="/contatti"
                className="rounded-full border border-text/30 bg-text/10 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-text hover:bg-text/20"
              >
                Parliamo
              </MagneticButton>
            </div>
          </div>

          <div>
            <p className="mb-4 text-[0.75rem] uppercase tracking-[0.2em] text-text/70">Navigazione</p>
            <ul className="space-y-2">
              {nav.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-lg text-text/90 transition hover:text-text"
                    data-cursor-hover
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[0.75rem] uppercase tracking-[0.2em] text-text/70">Progetti esterni</p>
            <ul className="space-y-2">
              {external.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg text-text/90 transition hover:text-text"
                    data-cursor-hover
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-text/20 pt-8 text-sm text-text/80 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Marco Vittorino — Growth Business Consultant</p>
          <p>P.IVA [placeholder]</p>
        </div>
      </div>
    </footer>
  )
}
