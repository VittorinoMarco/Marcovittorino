import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowUpRight, Code2, Euro, Hand } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AsciiPortrait, type PortraitMode } from '@/components/hero/AsciiPortrait'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { RevealWords } from '@/components/ui/Reveal'
import { useGSAP } from '@/hooks/useGSAP'
import { useScrollTo } from '@/hooks/useScrollTo'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

gsap.registerPlugin(ScrollTrigger)

type Token = { label: string; x: string; y: string; depth: number; chip?: boolean; delay: number }

/** Posizioni relative al ritratto: orbitano attorno alla figura. */
const TOKENS: Token[] = [
  { label: 'ROI', x: '-8%', y: '18%', depth: 26, chip: true, delay: 0 },
  { label: 'SELECT *', x: '4%', y: '3%', depth: 14, delay: 1.2 },
  { label: 'KPI', x: '98%', y: '12%', depth: 32, chip: true, delay: 0.6 },
  { label: '→ MVP', x: '104%', y: '38%', depth: 18, delay: 2 },
  { label: 'ERP', x: '-12%', y: '52%', depth: 28, chip: true, delay: 1.7 },
  { label: 'p95', x: '6%', y: '78%', depth: 12, delay: 0.3 },
  { label: 'A/B', x: '101%', y: '64%', depth: 24, chip: true, delay: 2.4 },
  { label: '{ api }', x: '84%', y: '0%', depth: 10, delay: 2.9 },
  { label: 'CRM', x: '95%', y: '86%', depth: 16, chip: true, delay: 0.9 },
  { label: 'SEO', x: '-6%', y: '34%', depth: 20, delay: 1.5 },
  { label: 'SaaS', x: '22%', y: '-3%', depth: 12, chip: true, delay: 3.2 },
  { label: '% conv.', x: '78%', y: '92%', depth: 14, delay: 2.1 },
]

function useRomeTime() {
  const [t, setT] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' })
    const tick = () => setT(fmt.format(new Date()))
    tick()
    const id = window.setInterval(tick, 20000)
    return () => window.clearInterval(id)
  }, [])
  return t
}

export function Hero({ loaderDone }: { loaderDone: boolean }) {
  const { reducedMotion } = useSmoothScroll()
  const scrollTo = useScrollTo()
  const [mode, setMode] = useState<PortraitMode>('code')
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const underlineRef = useRef<SVGPathElement>(null)
  const time = useRomeTime()

  // parallax dei token + tilt del solo ritratto (i controlli stanno fuori dal livello inclinato)
  useEffect(() => {
    const section = sectionRef.current
    const tilt = tiltRef.current
    if (!section || !tilt || reducedMotion) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    const tokens = section.querySelectorAll<HTMLElement>('[data-depth]')
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.9, ease: 'power3.out' })
    const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.9, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      ry(nx * 4)
      rx(-ny * 3)
      tokens.forEach((el) => {
        const d = Number(el.dataset.depth)
        gsap.to(el, { x: nx * d, y: ny * d, duration: 1.2, ease: 'power3.out', overwrite: 'auto' })
      })
    }
    section.addEventListener('pointermove', move)
    return () => section.removeEventListener('pointermove', move)
  }, [reducedMotion])

  // firma a mano: la linea si disegna
  useEffect(() => {
    const path = underlineRef.current
    if (!path) return
    const len = path.getTotalLength()
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    if (!loaderDone) return
    const tw = gsap.to(path, { strokeDashoffset: 0, duration: 1.1, delay: reducedMotion ? 0 : 2.6, ease: 'power2.inOut' })
    return () => {
      tw.kill()
    }
  }, [loaderDone, reducedMotion])

  // entrate
  useEffect(() => {
    if (!loaderDone || !sectionRef.current) return
    const root = sectionRef.current
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set('[data-hero-in]', { opacity: 1, y: 0 })
        return
      }
      gsap.fromTo('[data-hero-in]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.09, delay: 0.7 })
      gsap.fromTo('[data-token]', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.07, delay: 1.3 })
    }, root)
    return () => ctx.revert()
  }, [loaderDone, reducedMotion])

  // scorrendo: il testo sale e svanisce, il ritratto si avvicina
  useGSAP(() => {
    const section = sectionRef.current
    if (!section) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trig = { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 }
      if (textRef.current) gsap.to(textRef.current, { yPercent: -22, opacity: 0.1, ease: 'none', scrollTrigger: trig })
      if (stageRef.current) gsap.to(stageRef.current, { yPercent: -7, scale: 1.1, ease: 'none', scrollTrigger: trig })
    })
    return () => mm.revert()
  }, [])

  const toggle = () => setMode((m) => (m === 'code' ? 'business' : 'code'))

  return (
    <section ref={sectionRef} id="top" className="relative overflow-hidden bg-bg lg:h-[100svh] lg:min-h-[680px]">
      {/* griglia tecnica + alone cobalto al centro */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.6]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(10,14,26,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,14,26,0.05) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 60% 75% at 50% 60%, black 10%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 75% at 50% 60%, black 10%, transparent 75%)',
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-1/2 top-[34%] h-[70vh] w-[64vw] -translate-x-1/2 rounded-full opacity-70 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, rgba(35,65,245,0.2), transparent)' }}
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1500px] flex-col items-center px-6 pb-16 pt-24 text-center md:px-10 md:pt-[6.2rem] lg:h-full lg:pb-0">
        {/* TESTO */}
        <div ref={textRef} className="flex flex-col items-center will-change-transform">
          <h1
            className="display text-[clamp(2.3rem,4.5vw,4.3rem)] leading-[1] text-ink"
            aria-label="Capisco il business. Costruisco la tecnologia."
          >
            <RevealWords as="span" text="Capisco il business." onScroll={false} enabled={loaderDone} delay={0.25} className="!flex justify-center" />
            <RevealWords
              as="span"
              text="Costruisco la *tecnologia.*"
              onScroll={false}
              enabled={loaderDone}
              delay={0.5}
              className="!flex justify-center text-ink/35"
              accentClass="accent-serif text-accent !tracking-[-0.03em]"
            />
          </h1>
          <p data-hero-in className="mt-4 max-w-[40rem] text-[0.98rem] leading-relaxed text-muted md:mt-5 md:text-[1.08rem]">
            Consulente business e informatico a Roma. Strategia, siti, software su misura e marketing: un solo interlocutore, dall&apos;idea al sistema.
          </p>
        </div>

        {/* RITRATTO */}
        <div
          ref={stageRef}
          className="relative mt-3 w-[min(92vw,calc((100svh-20rem)/1.064),720px)] lg:min-w-[340px] will-change-transform md:mt-4"
        >
          {/* token che orbitano */}
          <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
            {TOKENS.map((t) => (
              <div key={t.label} data-depth={t.depth} className="absolute" style={{ left: t.x, top: t.y }}>
                <div data-token className="animate-floaty" style={{ animationDelay: `${t.delay}s` }}>
                  <span
                    className={
                      t.chip
                        ? 'inline-block rounded-full border border-ink/15 bg-bg/85 px-3 py-1 font-mono text-[0.7rem] text-ink/70 backdrop-blur'
                        : 'inline-block font-mono text-[0.74rem] text-ink/35'
                    }
                  >
                    {t.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* livello inclinato: solo il ritratto */}
          <div style={{ perspective: 1200 }}>
            <div ref={tiltRef} className="relative will-change-transform [transform-style:preserve-3d]">
              <AsciiPortrait mode={mode} ready={loaderDone} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-bg via-bg/75 to-transparent" aria-hidden />
            </div>
          </div>

          {/* fumetto (fuori dal livello inclinato: non si muove sotto il mouse) */}
          <button
            type="button"
            data-hero-in
            onClick={toggle}
            data-cursor={mode === 'code' ? 'Business' : 'Codice'}
            className="absolute right-[2%] top-[14%] z-20 flex items-center gap-2.5 rounded-2xl rounded-bl-sm border-2 border-ink bg-bg px-4 py-2.5 text-left shadow-[4px_4px_0_0_#080B14] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#080B14] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_0_#080B14]"
            aria-label="Cambia modalità del ritratto"
          >
            <span className="text-[0.95rem] font-semibold leading-tight text-ink">
              {mode === 'code' ? 'Ciao, sono Marco' : 'Parliamo di numeri?'}
            </span>
            <span className="text-accent">
              {mode === 'code' ? <Hand className="h-[18px] w-[18px]" /> : <Euro className="h-[18px] w-[18px]" />}
            </span>
          </button>

          {/* firma a mano */}
          <div data-hero-in className="pointer-events-none absolute bottom-[19%] left-1/2 z-10 -translate-x-1/2 -rotate-3 text-center" aria-hidden>
            <p className="hand text-[clamp(1.5rem,2.6vw,2.4rem)] font-bold leading-none text-accent" style={{ fontFamily: "'Caveat', cursive" }}>
              Marco Vittorino
            </p>
            <svg viewBox="0 0 220 16" className="mx-auto mt-0.5 h-3 w-[78%] text-accent" fill="none">
              <path ref={underlineRef} d="M3 11 C 40 3, 90 14, 130 7 S 200 4, 217 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* BARRA INFERIORE */}
        <div className="mt-6 flex w-full flex-col items-center gap-5 lg:absolute lg:inset-x-10 lg:bottom-7 lg:mt-0 lg:w-auto lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div data-hero-in className="flex flex-wrap items-center justify-center gap-2.5 md:gap-3 lg:justify-start">
            <MagneticButton
              to="/contatti"
              data-cursor="Scrivimi"
              className="group gap-3 rounded-full bg-ink py-3 pl-6 pr-2.5 text-[0.92rem] font-semibold text-bg transition-colors hover:bg-accent"
            >
              Parliamo del tuo progetto
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg text-ink transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </MagneticButton>
            <MagneticButton
              href="#lavori"
              onClick={(e) => scrollTo('lavori', e)}
              className="rounded-full border border-ink/20 bg-bg/70 px-6 py-3 text-[0.92rem] font-semibold text-ink backdrop-blur transition-colors hover:border-ink hover:bg-ink hover:text-bg"
            >
              Guarda i lavori
            </MagneticButton>
          </div>

          <div data-hero-in className="hidden lg:block">
            <div role="tablist" aria-label="Modalità ritratto" className="relative flex items-center rounded-full border border-ink/15 bg-bg/90 p-1 backdrop-blur">
              <span
                className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: mode === 'code' ? 'translateX(0)' : 'translateX(100%)' }}
                aria-hidden
              />
              {(
                [
                  ['code', 'Codice', Code2],
                  ['business', 'Business', Euro],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={mode === id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`relative z-10 flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] transition-colors ${
                    mode === id ? 'text-bg' : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div data-hero-in className="hidden items-center gap-6 font-mono text-[0.72rem] uppercase tracking-[0.18em] text-ink/55 lg:flex">
            <span>Roma · {time || '--:--'}</span>
            <span className="h-3 w-px bg-ink/20" />
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-signal" />
              Aperto a nuovi progetti
            </span>
            <button
              type="button"
              onClick={() => scrollTo('manifesto')}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink hover:bg-ink hover:text-bg"
              aria-label="Scorri alla prossima sezione"
            >
              <ArrowDown className="h-4 w-4 animate-floaty" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
