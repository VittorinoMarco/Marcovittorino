import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { IconGitHub, IconInstagram, IconLinkedIn } from '@/components/icons/SocialIcons'
import { SITE } from '@/data/site'
import { useScrollTo } from '@/hooks/useScrollTo'

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/chi-sono', label: 'Chi sono' },
  { to: '/contatti', label: 'Contatti' },
]

const EXTERNAL = [
  { label: 'Siti web', href: 'https://siti.marcovittorino.com' },
  { label: 'ERP per cantine', href: 'https://erp.marcovittorino.com' },
  { label: 'Menu Veloci', href: 'https://menuveloci.it' },
]

export function Footer() {
  const scrollTo = useScrollTo()
  return (
    <footer className="relative overflow-hidden bg-ink-2 text-bg">
      <div className="mx-auto max-w-[1500px] px-6 pt-20 md:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_0.6fr_0.8fr_0.6fr]">
          <div>
            <p className="display max-w-sm text-2xl text-bg">
              Business e tecnologia, <span className="accent-serif text-accent-light">nella stessa stanza.</span>
            </p>
            <p className="mt-4 font-mono text-[0.72rem] uppercase tracking-[0.18em] text-bg/45">
              {SITE.role} · {SITE.city}
            </p>
          </div>
          <div>
            <p className="eyebrow mb-4 text-bg/45">Naviga</p>
            <ul className="space-y-2">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="text-bg/80 transition-colors hover:text-accent-light">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-bg/45">Progetti</p>
            <ul className="space-y-2">
              {EXTERNAL.map((n) => (
                <li key={n.href}>
                  <a href={n.href} target="_blank" rel="noopener noreferrer" className="text-bg/80 transition-colors hover:text-accent-light">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-bg/45">Social</p>
            <div className="flex gap-2">
              {[
                [IconLinkedIn, SITE.socials.linkedin, 'LinkedIn'],
                [IconInstagram, SITE.socials.instagram, 'Instagram'],
                [IconGitHub, SITE.socials.github, 'GitHub'],
              ].map(([Icon, href, label]) => {
                const I = Icon as typeof IconLinkedIn
                return (
                  <a
                    key={label as string}
                    href={href as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label as string}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-bg/20 transition-colors hover:bg-bg hover:text-ink"
                  >
                    <I className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        <p
          className="display pointer-events-none mt-16 select-none text-center text-[clamp(3.4rem,15.5vw,15rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgba(242,240,235,0.2)]"
          aria-hidden
        >
          Marco Vittorino
        </p>

        <div className="flex flex-col gap-4 border-t border-bg/12 py-6 text-[0.85rem] text-bg/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}
            {SITE.piva ? ` · P.IVA ${SITE.piva}` : ''}
          </p>
          <button
            type="button"
            onClick={() => scrollTo('top')}
            data-cursor="Su"
            className="inline-flex w-fit items-center gap-2 transition-colors hover:text-bg"
          >
            Torna su <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  )
}
