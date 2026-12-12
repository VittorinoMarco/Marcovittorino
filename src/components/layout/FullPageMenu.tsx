import gsap from 'gsap'
import { ArrowUpRight, X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { IconGitHub, IconInstagram, IconLinkedIn } from '@/components/icons/SocialIcons'
import { CopyEmail } from '@/components/ui/CopyEmail'
import { SITE } from '@/data/site'
import { useMenu } from '@/hooks/useMenu'
import { useScrollTo } from '@/hooks/useScrollTo'

const ANCHORS = [
  { id: 'servizi', label: 'Servizi' },
  { id: 'metodo', label: 'Metodo' },
  { id: 'lavori', label: 'Lavori' },
]

const PAGES = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/chi-sono', label: 'Chi sono' },
  { to: '/contatti', label: 'Contatti' },
]

const EXTERNAL = [
  { label: 'Siti web', href: 'https://siti.marcovittorino.com' },
  { label: 'ERP per cantine', href: 'https://erp.marcovittorino.com' },
  { label: 'Menu Veloci', href: 'https://menuveloci.it' },
]

const SOCIALS = [
  { icon: IconLinkedIn, href: SITE.socials.linkedin, label: 'LinkedIn' },
  { icon: IconInstagram, href: SITE.socials.instagram, label: 'Instagram' },
  { icon: IconGitHub, href: SITE.socials.github, label: 'GitHub' },
]

export function FullPageMenu() {
  const { open, setOpen } = useMenu()
  const scrollTo = useScrollTo()
  const panelRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const items = panel.querySelectorAll('[data-menu-reveal]')
    if (open) {
      document.body.style.overflow = 'hidden'
      gsap.killTweensOf([panel, items])
      gsap.fromTo(
        panel,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.75, ease: 'expo.inOut' }
      )
      gsap.fromTo(items, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: 0.35 })
    } else {
      document.body.style.overflow = ''
      gsap.to(panel, { clipPath: 'inset(0 0 100% 0)', duration: 0.55, ease: 'expo.inOut' })
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const go = (id: string, e: React.MouseEvent) => {
    setOpen(false)
    window.setTimeout(() => scrollTo(id, e), 450)
    e.preventDefault()
  }

  return (
    <div
      ref={panelRef}
      className="fixed inset-0 z-[400] overflow-y-auto bg-ink text-bg"
      style={{ clipPath: 'inset(0 0 100% 0)' }}
      aria-hidden={!open}
      inert={!open ? true : undefined}
    >
      <div className="mx-auto flex min-h-full max-w-[1500px] flex-col px-6 pb-8 pt-5 md:px-10">
        <div className="flex items-center justify-between" data-menu-reveal>
          <span className="eyebrow text-bg/55">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Chiudi menu"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-bg/25 transition-colors hover:bg-bg hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-10 flex-1" aria-label="Menu principale">
          <ul>
            {[
              ...ANCHORS.map((a) => ({ key: a.id, label: a.label, anchor: a.id, to: '' })),
              ...PAGES.map((p) => ({ key: p.to, label: p.label, anchor: '', to: p.to })),
            ].map((item, i) => (
              <li key={item.key} data-menu-reveal className="border-b border-bg/12">
                {item.anchor ? (
                  <a
                    href={`#${item.anchor}`}
                    onClick={(e) => go(item.anchor, e)}
                    className="group flex items-baseline justify-between gap-4 py-4 md:py-5"
                  >
                    <span className="display text-[clamp(2.4rem,8vw,5.5rem)] transition-transform duration-500 group-hover:translate-x-3 group-hover:text-accent-light">
                      {item.label}
                    </span>
                    <span className="font-mono text-sm text-bg/40">0{i + 1}</span>
                  </a>
                ) : (
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline justify-between gap-4 py-4 md:py-5"
                  >
                    <span className="display text-[clamp(2.4rem,8vw,5.5rem)] transition-transform duration-500 group-hover:translate-x-3 group-hover:text-accent-light">
                      {item.label}
                    </span>
                    <ArrowUpRight className="h-6 w-6 text-bg/40" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 grid gap-8 border-t border-bg/12 pt-8 md:grid-cols-3" data-menu-reveal>
          <div>
            <p className="eyebrow mb-3 text-bg/45">Progetti</p>
            <ul className="space-y-1.5">
              {EXTERNAL.map((e) => (
                <li key={e.href}>
                  <a href={e.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-bg/80 transition-colors hover:text-accent-light">
                    {e.label}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-3 text-bg/45">Scrivimi</p>
            <CopyEmail className="inline-flex items-center gap-3 rounded-full bg-bg py-1.5 pl-5 pr-1.5 text-[0.9rem] text-ink" />
          </div>
          <div>
            <p className="eyebrow mb-3 text-bg/45">Social</p>
            <div className="flex gap-2">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-bg/25 transition-colors hover:bg-bg hover:text-ink"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
