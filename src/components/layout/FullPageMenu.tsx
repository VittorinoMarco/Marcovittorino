import gsap from 'gsap'
import { ArrowUpRight, X } from 'lucide-react'
import { IconGitHub, IconInstagram, IconLinkedIn } from '@/components/icons/SocialIcons'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useMenu } from '@/hooks/useMenu'

const mainNav = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/contatti', label: 'Contatti' },
]

const external = [
  { label: 'Siti Web', href: 'https://siti.marcovittorino.com' },
  { label: 'ERP Gestionale Cantine', href: 'https://erp.marcovittorino.com' },
  { label: 'Menu Veloci', href: 'https://menuveloci.it' },
]

const socials = [
  { icon: IconLinkedIn, href: 'https://www.linkedin.com/in/marcovittorino', label: 'LinkedIn' },
  { icon: IconInstagram, href: 'https://instagram.com/marcovittorino', label: 'Instagram' },
  { icon: IconGitHub, href: 'https://github.com/marcovittorino', label: 'GitHub' },
]

export function FullPageMenu() {
  const { open, setOpen } = useMenu()
  const scrollRef = useRef<HTMLDivElement>(null)
  const animateRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open || !animateRef.current) return
    const items = animateRef.current.querySelectorAll('[data-menu-reveal]')
    gsap.killTweensOf(items)
    gsap.fromTo(
      items,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.045,
        ease: 'power3.out',
        delay: 0.05,
      }
    )
    return () => {
      gsap.killTweensOf(items)
    }
  }, [open])

  useLayoutEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      scrollRef.current?.scrollTo(0, 0)
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div
      className={`fixed inset-0 z-[400] flex flex-col transition-opacity duration-300 ease-out ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
      inert={!open ? true : undefined}
    >
      <button
        type="button"
        className={`absolute inset-0 z-0 ${open ? '' : 'pointer-events-none'}`}
        onClick={() => setOpen(false)}
        tabIndex={open ? 0 : -1}
        aria-label="Chiudi menu"
      >
        <span className="absolute inset-0 bg-gradient-to-b from-[#1a0808] via-bg to-bg" />
        <span
          className="absolute inset-0 opacity-[0.35] mix-blend-soft-light"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
          }}
        />
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(192,57,43,0.35),transparent_55%)]" />
      </button>

      <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col">
        <div
          className={`flex h-[100dvh] min-h-0 w-full flex-col ${
            open ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Barra superiore compatta — niente “buco” sotto l’header del sito */}
          <header
            data-menu-reveal
            className="mx-auto flex w-full max-w-[1400px] shrink-0 items-center justify-between gap-4 border-b border-border/60 px-5 pb-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-10"
          >
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="font-serif text-lg leading-none tracking-tight text-text md:text-xl"
              data-cursor-hover
            >
              Marco Vittorino
            </Link>
            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-text/20 text-text transition hover:border-accent hover:bg-accent/10"
              onClick={() => setOpen(false)}
              aria-label="Chiudi menu"
              data-cursor-hover
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* Unico pannello scrollabile: tutto il resto */}
          <div
            ref={scrollRef}
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y] [scrollbar-gutter:stable]"
          >
            <div ref={animateRef} className="mx-auto max-w-[1400px] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 md:px-10 md:pt-8">
              <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:items-start">
                {/* Colonna principale — navigazione */}
                <div>
                  <p
                    data-menu-reveal
                    className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-accent"
                  >
                    Menu
                  </p>
                  <nav aria-label="Menu principale">
                    <ul className="flex flex-col">
                      {mainNav.map((item) => (
                        <li key={item.to} className="border-b border-border/40 last:border-0" data-menu-reveal>
                          <Link
                            to={item.to}
                            onClick={() => setOpen(false)}
                            className="group flex items-baseline justify-between gap-4 py-4 font-serif text-[clamp(1.85rem,5.5vw,3rem)] leading-none tracking-tight text-text transition hover:text-accent md:py-5"
                            data-cursor-hover
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="h-5 w-5 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 md:h-6 md:w-6" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>

                {/* Colonna secondaria — esterni + contatti */}
                <aside className="flex flex-col gap-10 lg:pt-8">
                  <div data-menu-reveal>
                    <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-accent">
                      Progetti esterni
                    </p>
                    <ul className="flex flex-col gap-0">
                      {external.map((item) => (
                        <li key={item.href} className="border-b border-border/30">
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-3 py-3.5 text-left text-[0.95rem] font-medium leading-snug text-text transition hover:text-accent md:text-base"
                            data-cursor-hover
                          >
                            <span className="flex-1">{item.label}</span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-accent" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div data-menu-reveal className="border-t border-border/50 pt-8">
                    <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-muted">
                      Contatti
                    </p>
                    <a
                      href="mailto:hello@marcovittorino.com"
                      className="break-words font-serif text-lg italic text-accent transition hover:text-accent-light md:text-xl"
                      data-cursor-hover
                    >
                      hello@marcovittorino.com
                    </a>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {socials.map(({ icon: Icon, href, label }) => (
                        <a
                          key={href}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-border/80 text-muted transition hover:border-accent hover:text-text"
                          aria-label={label}
                          data-cursor-hover
                        >
                          <Icon className="h-[18px] w-[18px]" />
                        </a>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
