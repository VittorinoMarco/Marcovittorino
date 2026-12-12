import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Code2, Euro, Hand } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AsciiPortrait, type PortraitMode } from '@/components/hero/AsciiPortrait'
import { ConsultMock, CountUp, MarketingMock, WebMock, WorkHubMock } from '@/components/mockups/Mockups'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { CopyEmail } from '@/components/ui/CopyEmail'
import { FadeUp, RevealWords } from '@/components/ui/Reveal'
import { ShaderBackground } from '@/components/ui/ShaderBackground'
import { SITE, STATS } from '@/data/site'
import { useGSAP } from '@/hooks/useGSAP'
import { pageVariants } from '@/utils/animations'

gsap.registerPlugin(ScrollTrigger)

type Chapter = { mode: PortraitMode; n: string; title: string; text: string; mock: ReactNode }

const CHAPTERS: Chapter[] = [
  {
    mode: 'business',
    n: '01',
    title: 'Parto dai numeri.',
    text: 'Prima di scrivere una riga di codice capisco come funziona la tua azienda: da dove arrivano i ricavi, dove si perde tempo, cosa conviene davvero fare per primo.',
    mock: <ConsultMock />,
  },
  {
    mode: 'code',
    n: '02',
    title: 'Poi lo costruisco.',
    text: 'Siti, gestionali su misura, piattaforme SaaS. Sviluppo io: niente traduzioni tra chi decide e chi realizza, e nessun passaggio di mano.',
    mock: <WebMock />,
  },
  {
    mode: 'business',
    n: '03',
    title: 'Misuro e correggo.',
    text: 'Obiettivi chiari, indicatori leggibili e un cruscotto semplice. Ciò che non si misura non migliora, e ciò che non migliora non vale il budget.',
    mock: <MarketingMock />,
  },
  {
    mode: 'code',
    n: '04',
    title: 'Automatizzo il resto.',
    text: 'Con WorkHub e l’AI tolgo il lavoro ripetitivo: ticket, contenuti, aggiornamenti. Il cliente vede i task e parla con la knowledge del progetto, in qualsiasi momento.',
    mock: <WorkHubMock />,
  },
]

const PRINCIPLES = [
  ['Prima il business, poi il codice.', 'Ogni scelta tecnica deve avere un perché economico.'],
  ['Un solo interlocutore.', 'Niente passaggi di mano tra consulente, agenzia e sviluppatore.'],
  ['Ciò che non si misura non migliora.', 'Obiettivi chiari e numeri leggibili, fin dal primo giorno.'],
  ['Semplice, finché si può.', 'Gli strumenti giusti per la tua dimensione: non di più, non di meno.'],
]

const STACK = ['React', 'TypeScript', 'Node.js', 'PocketBase', 'Supabase', 'WordPress', 'Tailwind', 'GSAP', 'SEO', 'AI & automazione']

export default function ChiSono() {
  const rootRef = useRef<HTMLElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const [heroMode, setHeroMode] = useState<PortraitMode>('code')
  const [mode, setMode] = useState<PortraitMode>('business')

  useGSAP(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // i capitoli cambiano modalità del ritratto
      gsap.utils.toArray<HTMLElement>('[data-chapter]', root).forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) setMode(el.dataset.mode as PortraitMode)
          },
        })
        // i mockup entrano con zoom e si allontanano uscendo
        const mock = el.querySelector('[data-mock]')
        if (mock) {
          gsap.fromTo(
            mock,
            { scale: 0.82, yPercent: 8, rotateX: 10, transformPerspective: 1200 },
            { scale: 1, yPercent: 0, rotateX: 0, ease: 'none', scrollTrigger: { trigger: mock, start: 'top 95%', end: 'top 45%', scrub: true } }
          )
          gsap.to(mock, { scale: 1.06, ease: 'none', scrollTrigger: { trigger: mock, start: 'top 45%', end: 'bottom 5%', scrub: true } })
        }
      })
      // ritratto dell'hero: respira allo scroll
      gsap.to('[data-hero-portrait]', {
        yPercent: -8,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
      })
      // numeri giganti: scorrimento orizzontale leggero
      gsap.fromTo(
        '[data-bigword]',
        { xPercent: 8 },
        { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '[data-bigword]', start: 'top bottom', end: 'bottom top', scrub: true } }
      )
    })

    // tilt del ritratto dell'hero sul mouse
    const tilt = tiltRef.current
    const hero = root.querySelector<HTMLElement>('[data-hero]')
    let off: (() => void) | undefined
    if (tilt && hero && window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.9, ease: 'power3.out' })
      const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.9, ease: 'power3.out' })
      const mv = (e: PointerEvent) => {
        ry((e.clientX / window.innerWidth - 0.5) * 8)
        rx(-(e.clientY / window.innerHeight - 0.5) * 6)
      }
      hero.addEventListener('pointermove', mv)
      off = () => hero.removeEventListener('pointermove', mv)
    }
    return () => {
      off?.()
      mm.revert()
    }
  }, [])

  return (
    <motion.main ref={rootRef} variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen bg-bg">
      <HelmetSEO
        title="Chi sono — Marco Vittorino | Consulente business e informatico"
        description="Marco Vittorino: consulente business e informatico in Calabria. Parto dai numeri, costruisco la tecnologia e misuro i risultati."
        canonical="https://marcovittorino.com/chi-sono"
      />

      {/* HERO */}
      <section data-hero className="relative overflow-hidden pb-10 pt-28 md:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(10,14,26,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,14,26,0.05) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse 70% 70% at 70% 50%, black 10%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 70% 50%, black 10%, transparent 75%)',
          }}
          aria-hidden
        />
        <div className="pointer-events-none absolute -right-[8%] top-[6%] h-[75vh] w-[55vw] rounded-full opacity-70 blur-[120px]" style={{ background: 'radial-gradient(closest-side, rgba(35,65,245,0.22), transparent)' }} aria-hidden />
        <div className="relative mx-auto grid max-w-[1500px] items-center gap-10 px-6 md:px-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="eyebrow text-accent">Chi sono</span>
            <h1 className="display mt-6 text-[clamp(2.8rem,7vw,7rem)] leading-[0.96] text-ink" aria-label="Sono Marco. Metà consulente, metà sviluppatore.">
              <RevealWords as="span" text="Sono Marco." onScroll={false} className="!flex" />
              <RevealWords as="span" text="Metà *consulente,*" onScroll={false} delay={0.2} className="!flex text-ink/35" />
              <RevealWords as="span" text="metà sviluppatore." onScroll={false} delay={0.4} className="!flex text-ink/35" />
            </h1>
            <FadeUp delay={0.5} className="mt-8 max-w-[34rem] space-y-4 text-[1.08rem] leading-relaxed text-muted">
              <p>
                Sono <strong className="font-semibold text-ink">{SITE.name}</strong>, consulente business e informatico in {SITE.city}. Aiuto aziende e professionisti a trasformare gli obiettivi di crescita in sistemi concreti: siti, gestionali, prodotti SaaS e marketing.
              </p>
              <p>Parlo la lingua del titolare e quella dello sviluppatore, e faccio in modo che si capiscano.</p>
            </FadeUp>
            <FadeUp delay={0.6} className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/contatti"
                data-cursor="Scrivimi"
                className="group inline-flex items-center gap-3 rounded-full bg-ink py-2.5 pl-6 pr-2.5 text-[0.95rem] font-semibold text-bg transition-colors hover:bg-accent"
              >
                Parliamone
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg text-ink transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <Link to="/portfolio" className="rounded-full border border-ink/20 px-6 py-3 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg">
                Guarda i lavori
              </Link>
            </FadeUp>
          </div>

          <div data-hero-portrait className="relative mx-auto w-full max-w-[640px] will-change-transform">
            <div style={{ perspective: 1200 }}>
              <div ref={tiltRef} className="relative [transform-style:preserve-3d]">
                <AsciiPortrait mode={heroMode} ready />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-bg via-bg/75 to-transparent" aria-hidden />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHeroMode((m) => (m === 'code' ? 'business' : 'code'))}
              data-cursor={heroMode === 'code' ? 'Business' : 'Codice'}
              aria-label="Cambia modalità del ritratto"
              className="absolute right-[2%] top-[12%] z-20 flex items-center gap-2.5 rounded-2xl rounded-bl-sm border-2 border-ink bg-bg px-4 py-2.5 shadow-[4px_4px_0_0_#080B14] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#080B14] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_0_#080B14]"
            >
              <span className="text-[0.95rem] font-semibold text-ink">{heroMode === 'code' ? 'Muovi il mouse' : 'Parliamo di numeri?'}</span>
              <span className="text-accent">{heroMode === 'code' ? <Hand className="h-[18px] w-[18px]" /> : <Euro className="h-[18px] w-[18px]" />}</span>
            </button>
            <p className="hand pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 -rotate-3 text-[clamp(1.5rem,2.6vw,2.3rem)] font-bold text-accent" style={{ fontFamily: "'Caveat', cursive" }} aria-hidden>
              Marco Vittorino
            </p>
          </div>
        </div>
      </section>

      {/* SCROLLY: il ritratto cambia con il racconto */}
      <section className="relative bg-ink text-bg">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-6 py-24 md:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-32">
          <div className="hidden lg:block">
            <div className="sticky top-24 mx-auto" style={{ maxWidth: 'calc((100svh - 14rem) / 1.064 + 2rem)' }}>
              <div className="relative overflow-hidden rounded-[2rem] bg-bg p-4 shadow-[0_40px_100px_-40px_rgba(35,65,245,0.55)]">
                <AsciiPortrait mode={mode} ready />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-bg to-transparent" aria-hidden />
                <div className="absolute inset-x-5 bottom-5 flex items-center justify-between font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
                  <span className="flex items-center gap-2">
                    {mode === 'code' ? <Code2 className="h-3.5 w-3.5" /> : <Euro className="h-3.5 w-3.5" />}
                    {mode === 'code' ? 'Modalità codice' : 'Modalità business'}
                  </span>
                  <span>{mode === 'code' ? '</>' : '€ %'}</span>
                </div>
              </div>
              <p className="mt-4 text-center font-mono text-[0.68rem] uppercase tracking-[0.18em] text-bg/45">Scorri: il ritratto segue la storia</p>
            </div>
          </div>

          <div>
            {CHAPTERS.map((c) => (
              <article key={c.n} data-chapter data-mode={c.mode} className="flex min-h-[92svh] flex-col justify-center gap-8 py-14 lg:py-20">
                <div>
                  <span className="font-mono text-sm text-accent-light">{c.n}</span>
                  <h2 className="display mt-3 text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.98]">{c.title}</h2>
                  <p className="mt-5 max-w-[34rem] text-[1.08rem] leading-relaxed text-bg/65">{c.text}</p>
                </div>
                <div data-mock className="relative aspect-[4/3] w-full max-w-[620px] will-change-transform" style={{ perspective: 1200 }}>
                  {c.mock}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* NUMERI */}
      <section className="relative overflow-hidden bg-bg py-24 md:py-36">
        <p data-bigword className="display pointer-events-none whitespace-nowrap text-[clamp(8rem,26vw,26rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgba(8,11,20,0.14)]" aria-hidden>
          Business × Codice × Business
        </p>
        <div className="relative mx-auto mt-[-4rem] grid max-w-[1500px] gap-10 px-6 sm:grid-cols-3 md:px-10">
          {[
            [STATS.sites, '+', 'Siti realizzati'],
            [STATS.clients, '+', 'Clienti seguiti'],
            [STATS.years, '+', 'Anni di esperienza'],
          ].map(([n, s, l]) => (
            <FadeUp key={l as string} className="rounded-[2rem] border border-ink/12 bg-surface/70 p-8 backdrop-blur">
              <p className="display text-[clamp(3.4rem,7vw,6.4rem)] leading-none text-ink">
                <CountUp to={n as number} suffix={s as string} duration={2200} />
              </p>
              <p className="mt-3 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted">{l}</p>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* PRINCIPI + STRUMENTI */}
      <section className="bg-bg pb-24 md:pb-36">
        <div className="mx-auto max-w-[1500px] px-6 md:px-10">
          <span className="eyebrow text-ink/55">Come lavoro</span>
          <RevealWords as="h2" text="Quattro regole, *sempre* le stesse." className="display mt-5 text-[clamp(2.2rem,5vw,4.4rem)] text-ink" />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {PRINCIPLES.map(([t, d], i) => (
              <FadeUp key={t} delay={(i % 2) * 0.08}>
                <div className="group relative h-full overflow-hidden rounded-[1.8rem] bg-ink p-8 text-bg transition-transform duration-500 hover:-translate-y-1.5 md:p-10">
                  <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-60" aria-hidden />
                  <span className="relative font-mono text-sm text-accent-light">0{i + 1}</span>
                  <p className="display relative mt-6 text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.05]">{t}</p>
                  <p className="relative mt-3 max-w-[26rem] text-bg/60">{d}</p>
                </div>
              </FadeUp>
            ))}
          </div>
          <FadeUp className="mt-14 rounded-[1.8rem] border border-ink/12 p-8">
            <p className="eyebrow mb-5 text-ink/45">Strumenti con cui costruisco</p>
            <div className="flex flex-wrap gap-2">
              {STACK.map((t) => (
                <span key={t} className="rounded-full border border-ink/15 px-4 py-2 font-mono text-[0.76rem] text-ink/75 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-bg">
                  {t}
                </span>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* CHIUSURA */}
      <section className="relative overflow-hidden bg-ink py-28 text-bg md:py-40">
        <div className="absolute inset-0 opacity-70" aria-hidden>
          <ShaderBackground />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink/40" aria-hidden />
        <div className="relative mx-auto max-w-[1500px] px-6 md:px-10">
          <p className="eyebrow text-bg/60">Il prossimo passo</p>
          <Link to="/contatti" data-cursor="Scrivimi" className="group mt-6 flex items-end justify-between gap-6">
            <span className="display text-[clamp(2.8rem,9vw,8.5rem)] leading-[0.92]">
              Lavoriamo <span className="accent-serif text-accent-light">insieme</span>.
            </span>
            <span className="mb-2 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-bg text-ink transition-transform duration-500 group-hover:rotate-45 md:h-28 md:w-28">
              <ArrowUpRight className="h-7 w-7 md:h-12 md:w-12" />
            </span>
          </Link>
          <div className="mt-10">
            <CopyEmail className="inline-flex items-center gap-3 rounded-full bg-bg/10 py-1.5 pl-5 pr-1.5 text-[0.95rem] text-bg ring-1 ring-bg/20 backdrop-blur" />
          </div>
        </div>
      </section>
    </motion.main>
  )
}
