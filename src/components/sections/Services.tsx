import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, useSyncExternalStore, type ReactNode } from 'react'
import { ConsultMock, ErpMock, MarketingMock, WebMock, WorkHubMock } from '@/components/mockups/Mockups'
import { SaluMock } from '@/components/mockups/SaluMock'
import { FadeUp, RevealWords } from '@/components/ui/Reveal'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

type Service = {
  n: string
  title: string
  tagline: string
  points: string[]
  chips: { label: string; pos: string }[]
  tint: string
  mock: ReactNode
}

const SERVICES: Service[] = [
  {
    n: '01',
    title: 'Consulenza strategica',
    tagline: 'Dove investire tempo e budget, in che ordine e con quali numeri.',
    points: ['Analisi dei processi', 'Roadmap digitale', 'KPI e misurazione', 'Go-to-market'],
    chips: [
      { label: 'ROI', pos: '-left-3 top-[10%] md:-left-8' },
      { label: 'Roadmap Q3', pos: '-right-2 top-[30%] md:-right-8' },
      { label: 'KPI ✓', pos: 'left-[10%] -bottom-3 md:-bottom-6' },
    ],
    tint: 'rgba(35,65,245,0.16)',
    mock: <ConsultMock />,
  },
  {
    n: '02',
    title: 'Siti web & presenza digitale',
    tagline: 'Siti veloci e curati, pensati per farsi trovare e trasformare le visite in richieste.',
    points: ['Siti vetrina', 'Landing page', 'E-commerce', 'SEO e performance'],
    chips: [
      { label: 'Mobile first', pos: '-left-3 top-[14%] md:-left-8' },
      { label: 'SEO', pos: '-right-2 top-[8%] md:-right-6' },
      { label: 'Core Web Vitals', pos: '-right-2 -bottom-3 md:-right-8 md:-bottom-5' },
    ],
    tint: 'rgba(255,90,44,0.15)',
    mock: <WebMock />,
  },
  {
    n: '03',
    title: 'Software, ERP & SaaS',
    tagline: 'Gestionali e piattaforme su misura: dai processi interni al prodotto.',
    points: ['ERP e gestionali', 'Prodotti SaaS', 'API e integrazioni', 'MCP per ChatGPT e Claude'],
    chips: [
      { label: 'API', pos: '-left-3 top-[22%] md:-left-8' },
      { label: 'Ruoli e permessi', pos: '-right-2 top-[6%] md:-right-8' },
      { label: 'MCP · ChatGPT · Claude', pos: 'left-[8%] -bottom-3 md:-bottom-6' },
    ],
    tint: 'rgba(231,176,75,0.2)',
    mock: <ErpMock />,
  },
  {
    n: '04',
    title: 'Marketing & automazione',
    tagline: 'Acquisizione, contenuti e automazioni, con l’AI dove ha davvero senso.',
    points: ['Campagne e funnel', 'Contenuti social', 'Automazioni', 'CRM e lead'],
    chips: [
      { label: 'Lead → Cliente', pos: '-left-3 top-[12%] md:-left-9' },
      { label: 'AI', pos: '-right-2 top-[44%] md:-right-6' },
      { label: 'CPL −31%', pos: 'left-[12%] -bottom-3 md:-bottom-6' },
    ],
    tint: 'rgba(31,178,107,0.16)',
    mock: <MarketingMock />,
  },
  {
    n: '05',
    title: 'WorkHub: il lavoro, in un solo posto',
    tagline:
      'Il sistema con cui gestisco tutto: social, ticket risolti in autonomia dall’AI, task visibili al cliente e una knowledge del progetto con cui parlare.',
    points: ['Social e calendario', 'Ticket autonomi', 'Task per il cliente', 'Knowledge del progetto'],
    chips: [
      { label: 'Ticket → AI', pos: '-left-3 top-[18%] md:-left-9' },
      { label: 'Vista cliente', pos: '-right-2 top-[26%] md:-right-9' },
      { label: 'Chat con la knowledge', pos: 'left-[6%] -bottom-3 md:-bottom-6' },
    ],
    tint: 'rgba(86,112,255,0.18)',
    mock: <WorkHubMock />,
  },
  {
    n: '06',
    title: 'App mobile, con l’AI dentro',
    tagline:
      'App per iPhone che si collegano ai tuoi dati e all’AI. Come Salù: legge Apple Salute e Apple Watch, si integra con Life OS e con ChatGPT o Claude per analizzare sonno e allenamenti.',
    points: ['App iOS', 'Apple Salute e Watch', 'Integrazione con Life OS', 'Analisi con ChatGPT e Claude'],
    chips: [
      { label: 'Apple Watch', pos: '-left-3 top-[12%] md:-left-9' },
      { label: 'Life OS', pos: '-right-2 top-[10%] md:-right-8' },
      { label: 'Salù', pos: 'left-[10%] -bottom-3 md:-bottom-6' },
    ],
    tint: 'rgba(157,123,255,0.2)',
    mock: <SaluMock />,
  },
]

const Q = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
function subscribe(cb: () => void) {
  const m = window.matchMedia(Q)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}
const getSnap = () => window.matchMedia(Q).matches
const getServerSnap = () => false

function Chip({ label, pos }: { label: string; pos: string }) {
  return (
    <span
      data-chip
      className={`absolute z-10 rounded-full border border-ink/10 bg-bg/95 px-3 py-1.5 font-mono text-[0.68rem] font-medium text-ink shadow-[0_10px_30px_-12px_rgba(8,11,20,0.45)] backdrop-blur md:text-[0.74rem] ${pos}`}
    >
      {label}
    </span>
  )
}

export function Services() {
  const rootRef = useRef<HTMLElement>(null)
  const pinned = useSyncExternalStore(subscribe, getSnap, getServerSnap)

  useGSAP(() => {
    const root = rootRef.current
    if (!root || !pinned) return
    const N = SERVICES.length
    const texts = gsap.utils.toArray<HTMLElement>('[data-s-text]', root)
    const mocks = gsap.utils.toArray<HTMLElement>('[data-s-mock]', root)
    const navs = gsap.utils.toArray<HTMLElement>('[data-s-nav]', root)
    const tints = gsap.utils.toArray<HTMLElement>('[data-s-tint]', root)
    const bar = root.querySelector<HTMLElement>('[data-s-bar]')
    const count = root.querySelector<HTMLElement>('[data-s-count]')

    gsap.set(texts.slice(1), { autoAlpha: 0, y: 60 })
    gsap.set(tints.slice(1), { autoAlpha: 0 })
    gsap.set(mocks, { transformPerspective: 1400 })
    gsap.set(mocks.slice(1), { autoAlpha: 0, scale: 0.78, yPercent: 14, rotateX: 16 })

    let last = -1
    const setActive = (idx: number) => {
      if (idx === last) return
      last = idx
      navs.forEach((el, k) => {
        el.dataset.active = k === idx ? '1' : '0'
      })
      if (count) count.textContent = String(idx + 1).padStart(2, '0')
    }
    setActive(0)

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: `+=${N * 90}%`,
        pin: true,
        scrub: 0.8,
        anticipatePin: 1,
        onUpdate: (self) => setActive(Math.min(N - 1, Math.floor(self.progress * N + 0.0001))),
      },
    })

    SERVICES.forEach((_, i) => {
      const zoom = mocks[i]?.querySelector('[data-zoom]')
      const chips = mocks[i]?.querySelectorAll('[data-chip]')
      // zoom sul mockup + controzoom delle etichette
      if (zoom) tl.fromTo(zoom, { scale: 1 }, { scale: 1.13, duration: 0.7 }, i + 0.2)
      if (chips?.length) tl.fromTo(chips, { scale: 1 }, { scale: 0.82, duration: 0.7 }, i + 0.2)
      if (i < N - 1) {
        tl.to(texts[i], { autoAlpha: 0, y: -60, duration: 0.2, ease: 'power2.in' }, i + 0.8)
        tl.to(mocks[i], { autoAlpha: 0, scale: 1.25, yPercent: -6, duration: 0.22, ease: 'power2.in' }, i + 0.8)
        tl.to(tints[i], { autoAlpha: 0, duration: 0.25 }, i + 0.8)
        tl.to(texts[i + 1], { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, i + 0.9)
        tl.to(mocks[i + 1], { autoAlpha: 1, scale: 1, yPercent: 0, rotateX: 0, duration: 0.3, ease: 'power2.out' }, i + 0.9)
        tl.to(tints[i + 1], { autoAlpha: 1, duration: 0.25 }, i + 0.85)
      }
    })
    if (bar) tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: N - 0.1 }, 0)
  }, [pinned])

  return (
    <section id="servizi" ref={rootRef} className="relative bg-bg" aria-labelledby="servizi-title">
      {pinned ? (
        <div className="relative h-[100svh] overflow-hidden">
          {/* alone colorato dietro al mockup: cambia con il servizio */}
          {SERVICES.map((s) => (
            <div
              key={s.n}
              data-s-tint
              aria-hidden
              className="pointer-events-none absolute right-[-8%] top-[8%] h-[84%] w-[62%] rounded-full blur-[120px]"
              style={{ background: `radial-gradient(closest-side, ${s.tint}, transparent)` }}
            />
          ))}
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(10,14,26,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,14,26,0.045) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
              maskImage: 'radial-gradient(ellipse 70% 70% at 70% 50%, black 10%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 70% 50%, black 10%, transparent 75%)',
            }}
            aria-hidden
          />

          <div className="relative mx-auto grid h-full max-w-[1500px] grid-cols-[0.82fr_1.18fr] gap-10 px-10 pb-[clamp(1rem,4vh,2.5rem)] pt-[clamp(5rem,12vh,7rem)] xl:gap-16">
            {/* testo */}
            <div className="relative flex min-h-0 flex-col">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-ink/55" id="servizi-title">Servizi</span>
                <span className="font-mono text-[0.78rem] text-ink/55">
                  <b data-s-count className="text-ink">01</b> / {String(SERVICES.length).padStart(2, '0')}
                </span>
              </div>
              <div className="relative mt-[clamp(.75rem,3.2vh,2rem)] min-h-0 flex-1">
                {SERVICES.map((s, i) => (
                  <div key={s.n} data-s-text className="absolute inset-x-0 top-0" aria-hidden={i !== 0 ? undefined : undefined}>
                    <span className="font-mono text-sm text-accent">{s.n}</span>
                    <h3 className="display mt-3 text-[clamp(2rem,min(4vw,7.6vh),4.1rem)] leading-[0.98] text-ink">{s.title}</h3>
                    <p className="mt-[clamp(.75rem,2.4vh,1.5rem)] max-w-[30rem] text-[clamp(.95rem,2.4vh,1.08rem)] leading-relaxed text-muted">{s.tagline}</p>
                    <ul className="mt-[clamp(.75rem,2.6vh,1.75rem)] flex max-w-[30rem] flex-wrap gap-2">
                      {s.points.map((t) => (
                        <li key={t} className="rounded-full border border-ink/15 bg-bg/70 px-3.5 py-1.5 font-mono text-[0.72rem] text-ink/70 backdrop-blur">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {/* indice con avanzamento */}
              <div className="relative mt-[clamp(.5rem,2vh,1rem)] flex items-stretch gap-5">
                <div className="relative w-px bg-ink/15 short:hidden">
                  <div data-s-bar className="absolute inset-x-[-0.5px] top-0 h-full w-[2px] origin-top scale-y-0 bg-accent" />
                </div>
                <ol className="space-y-1.5 py-0.5 short:flex short:items-center short:space-y-0 short:gap-3.5">
                  {SERVICES.map((s) => (
                    <li
                      key={s.n}
                      data-s-nav
                      data-active="0"
                      className="group flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-ink/35 transition-colors duration-300 data-[active=1]:text-ink"
                    >
                      <span>{s.n}</span>
                      <span className="normal-case tracking-normal short:hidden short:group-data-[active=1]:inline">{s.title.split(':')[0]}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* palco dei mockup */}
            <div className="relative flex items-center justify-center" style={{ perspective: 1400 }}>
              <div className="relative aspect-[4/3] w-[min(100%,calc((100svh-12rem)*1.333))]">
                {SERVICES.map((s) => (
                  <div key={s.n} data-s-mock className="absolute inset-0 will-change-transform">
                    <div data-zoom className="h-full w-full">{s.mock}</div>
                    {s.chips.map((c) => (
                      <Chip key={c.label} {...c} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1500px] px-6 py-20 md:px-10 md:py-28">
          <span className="eyebrow text-ink/55" id="servizi-title">Servizi</span>
          <RevealWords as="h2" text="Business e informatica, *insieme.*" className="display mt-5 text-[clamp(2.4rem,7vw,4.6rem)] text-ink" />
          <div className="mt-12 space-y-14 md:space-y-20">
            {SERVICES.map((s) => (
              <FadeUp key={s.n}>
                <article className="grid items-center gap-8 lg:grid-cols-2">
                  <div>
                    <span className="font-mono text-sm text-accent">{s.n}</span>
                    <h3 className="display mt-2 text-[clamp(1.9rem,4.6vw,3rem)] leading-[1] text-ink">{s.title}</h3>
                    <p className="mt-4 max-w-[34rem] text-[1.02rem] leading-relaxed text-muted">{s.tagline}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.points.map((t) => (
                        <li key={t} className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[0.68rem] text-ink/65">{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="relative aspect-[4/3] w-full">{s.mock}</div>
                </article>
              </FadeUp>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
