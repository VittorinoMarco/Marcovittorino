import gsap from 'gsap'
import { X } from 'lucide-react'
import { IconGitHub, IconInstagram, IconLinkedIn } from '@/components/icons/SocialIcons'
import { useEffect, useRef } from 'react'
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
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const itemsRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    const root = rootRef.current
    const panel = panelRef.current
    const items = itemsRef.current
    if (!root || !panel || !items) return

    const q = items.querySelectorAll('.menu-item')

    if (open) {
      wasOpenRef.current = true
      document.body.style.overflow = 'hidden'
      gsap.set(root, { pointerEvents: 'auto' })
      gsap.fromTo(
        panel,
        { xPercent: -100 },
        { xPercent: 0, duration: 0.65, ease: 'power3.inOut' }
      )
      gsap.fromTo(
        q,
        { y: 48, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', delay: 0.15 }
      )
      return () => {
        document.body.style.overflow = ''
      }
    }

    if (!open && wasOpenRef.current) {
      gsap.to(q, {
        y: 32,
        opacity: 0,
        duration: 0.25,
        stagger: 0.03,
        ease: 'power2.in',
      })
      gsap.to(panel, {
        xPercent: -100,
        duration: 0.45,
        ease: 'power3.in',
        delay: 0.05,
        onComplete: () => {
          gsap.set(root, { pointerEvents: 'none' })
          document.body.style.overflow = ''
        },
      })
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className={`fixed inset-0 z-[400] ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        className={`absolute inset-0 bg-bg/80 backdrop-blur-sm transition-opacity ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={() => setOpen(false)}
        tabIndex={open ? 0 : -1}
        aria-label="Chiudi menu"
      />
      <div
        ref={panelRef}
        className="grain-bg absolute left-0 top-0 flex h-full w-full max-w-xl flex-col border-r border-border bg-surface px-8 pb-12 pt-28 md:px-14"
        style={{ transform: 'translateX(-100%)' }}
      >
        <button
          type="button"
          className="absolute right-6 top-8 text-muted hover:text-text"
          onClick={() => setOpen(false)}
          aria-label="Chiudi"
          data-cursor-hover
        >
          <X className="h-8 w-8" />
        </button>

        <div ref={itemsRef} className="flex flex-1 flex-col gap-10 overflow-y-auto">
          <div>
            <p className="mb-4 text-[0.75rem] uppercase tracking-[0.2em] text-muted">Navigazione</p>
            <ul className="space-y-2">
              {mainNav.map((item) => (
                <li key={item.to} className="menu-item">
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="group relative block font-serif text-[clamp(2rem,7vw,3.5rem)] leading-tight text-text"
                    data-cursor-hover
                  >
                    <span className="relative inline-block">
                      {item.label}
                      <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-accent transition-all duration-300 group-hover:w-full" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[0.75rem] uppercase tracking-[0.2em] text-muted">Progetti esterni</p>
            <ul className="space-y-3">
              {external.map((item) => (
                <li key={item.href} className="menu-item">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block text-lg text-muted transition hover:text-text md:text-xl"
                    data-cursor-hover
                  >
                    <span className="relative inline-block">
                      {item.label}
                      <span className="absolute bottom-0 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="menu-item mt-auto border-t border-border pt-8">
            <a
              href="mailto:hello@marcovittorino.com"
              className="block font-serif text-2xl text-text md:text-3xl"
              data-cursor-hover
            >
              hello@marcovittorino.com
            </a>
            <div className="mt-6 flex gap-4">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-border p-3 text-muted transition hover:border-accent hover:text-text"
                  aria-label={label}
                  data-cursor-hover
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
