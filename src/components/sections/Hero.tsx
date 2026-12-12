import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowUpRight, Clock, Code2, Euro, Hand, TrendingUp } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AsciiPortrait, type PortraitMode } from '@/components/hero/AsciiPortrait'
import { CHART_ANCHORS, LAST, RESULT_CARDS, STAGE_CHIPS } from '@/components/hero/portraitMorph'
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

/** I capitoli della storia, nell'ordine in cui compaiono scorrendo. */
const RAIL = ['Persona', 'Dati', 'Sito', 'Software', 'App', 'AI', 'Risultati']

const CHIPS = [
  { key: 'fatturato', label: 'Più fatturato', Icon: TrendingUp, tone: 'text-signal' },
  { key: 'richieste', label: 'Più richieste', Icon: ArrowUpRight, tone: 'text-accent' },
  { key: 'ore', label: 'Meno ore perse', Icon: Clock, tone: 'text-accent' },
] as const

/** Quanto dura la storia, in altezze di schermo (oltre alla prima). */
const LEN = 6.6
/** La storia parte solo se c'è spazio e se il movimento non è ridotto. */
const STORY_Q = '(prefers-reduced-motion: no-preference) and (min-height: 520px)'

/** Didascalie: finestre [entra da, entra a, esce da, esce a] sul progresso dei capitoli (0..6). */
const CAPTIONS: Array<{ id: string; win: number[]; a: ReactNode; b: ReactNode }> = [
  {
    id: 'dati-1',
    win: [0.08, 0.22, 0.45, 0.6],
    a: 'Questo sono io.',
    b: (
      <>
        Ecco cosa faccio <span className="accent-serif text-accent">ai tuoi numeri.</span>
      </>
    ),
  },
  {
    id: 'dati-2',
    win: [0.72, 0.9, 1.1, 1.3],
    a: 'Il mio lavoro?',
    b: (
      <>
        Far salire <span className="accent-serif text-accent">questa linea.</span>
      </>
    ),
  },
  {
    id: 'sito',
    win: [1.4, 1.6, 2.1, 2.3],
    a: 'Quella linea parte da un sito',
    b: (
      <>
        che <span className="accent-serif text-accent">porta richieste.</span>
      </>
    ),
  },
  {
    id: 'software',
    win: [2.4, 2.6, 3.1, 3.3],
    a: 'Poi il software su misura',
    b: (
      <>
        che ti <span className="accent-serif text-accent">toglie ore.</span>
      </>
    ),
  },
  {
    id: 'app',
    win: [3.4, 3.6, 4.1, 4.3],
    a: 'Se serve, anche un’app',
    b: (
      <>
        pensata <span className="accent-serif text-accent">su di te.</span>
      </>
    ),
  },
  {
    id: 'ai',
    win: [4.4, 4.6, 5.1, 5.3],
    a: 'E ci parli, come in chat:',
    b: (
      <>
        ChatGPT e Claude <span className="accent-serif text-accent">collegati a tutto.</span>
      </>
    ),
  },
  {
    id: 'risultati',
    win: [5.4, 5.6, 99, 100],
    a: 'Il risultato?',
    b: (
      <>
        Numeri che <span className="accent-serif text-accent">si vedono.</span>
      </>
    ),
  },
]

const KPIS = [
  { label: 'Richieste', value: '+53%', sub: 'da 30 a 46 al mese' },
  { label: 'Fatturato dal sito', value: '€ 6.863', sub: 'al mese, oggi € 4.500' },
  { label: 'Tempo liberato', value: '4,2 h', sub: 'a settimana, 27 giorni l’anno' },
]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

/** Dalla posizione di scroll (0..1) al capitolo (0..LAST): ogni passaggio muove, poi la scena resta ferma. */
function toChapter(p: number) {
  const HEAD = 0.05
  const TAIL = 0.03
  const x = clamp01((p - HEAD) / (1 - HEAD - TAIL)) * LAST
  if (x >= LAST) return LAST
  const i = Math.floor(x)
  return i + clamp01((x - i) / 0.56)
}

function useStoryMode() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(STORY_Q)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia(STORY_Q).matches,
    () => false
  )
}

function useLocalTime() {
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

const chipCls =
  'flex items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/15 bg-bg/90 px-[clamp(8px,2cqw,14px)] py-[clamp(3px,.8cqw,6px)] font-mono text-[clamp(9px,1.6cqw,11.5px)] uppercase tracking-[0.12em] text-ink shadow-[0_8px_26px_-10px_rgba(8,11,20,0.4)] backdrop-blur'

export function Hero({ loaderDone }: { loaderDone: boolean }) {
  const { reducedMotion } = useSmoothScroll()
  const story = useStoryMode()
  const scrollTo = useScrollTo()
  const [mode, setMode] = useState<PortraitMode>('code')
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const capsRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const underlineRef = useRef<SVGPathElement>(null)
  const time = useLocalTime()
  const morph = useRef(0) // capitolo corrente della storia (scritto dallo scroll)
  const [step, setStep] = useState(0)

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

  // scorrendo: il ritratto diventa grafico, sito, gestionale, app, chat con l'AI e risultati
  useGSAP(() => {
    const section = sectionRef.current
    if (!section || !story) return
    const mm = gsap.matchMedia()
    mm.add(STORY_Q, () => {
      const q = gsap.utils.selector(section)
      const sc = (screens: number) => screens / LEN
      const items = Array.from(section.querySelectorAll<HTMLElement>('[data-win]')).map((el) => ({
        el,
        w: (el.dataset.win ?? '0,0,0,0').split(',').map(Number),
        kind: el.dataset.kind ?? 'cap',
      }))
      const apply = (m: number) => {
        for (const { el, w, kind } of items) {
          const vin = smooth(clamp01((m - w[0]) / (w[1] - w[0])))
          const vout = smooth(clamp01((m - w[2]) / (w[3] - w[2])))
          const v = vin * (1 - vout)
          if (v < 0.005) {
            if (el.style.visibility !== 'hidden') {
              el.style.visibility = 'hidden'
              el.style.opacity = '0'
              el.style.pointerEvents = 'none'
            }
            continue
          }
          el.style.visibility = 'visible'
          el.style.opacity = String(v)
          if (kind === 'cta') el.style.pointerEvents = v > 0.6 ? 'auto' : 'none'
          if (kind === 'fade' || kind === 'cta') continue
          const d = kind === 'chip' ? 10 : 26
          const ty = (1 - vin) * d - vout * d
          el.style.transform = kind === 'chip' ? `translateY(${ty}px) scale(${0.86 + 0.14 * v})` : `translateY(${ty}px)`
        }
      }
      let last = -1
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const m = toChapter(self.progress)
            morph.current = m
            apply(m)
            const st = Math.min(LAST, Math.round(m))
            if (st !== last) {
              last = st
              setStep(st)
            }
          },
        },
      })
      if (textRef.current) tl.to(textRef.current, { yPercent: -30, autoAlpha: 0, duration: sc(0.3) }, 0)
      tl.to(q('[data-fade-early]'), { autoAlpha: 0, duration: sc(0.2) }, 0)
      tl.to(q('[data-bar-fade]'), { autoAlpha: 0, duration: sc(0.25) }, sc(0.05))
      tl.to(q('[data-scroll-hint]'), { autoAlpha: 0, duration: sc(0.12) }, 0)
      tl.to(q('[data-tokens]'), { autoAlpha: 0, scale: 1.08, duration: sc(0.45) }, sc(0.35))
      tl.to(q('[data-bottom-fade]'), { opacity: 0, duration: sc(0.35) }, sc(0.3))
      const stage = stageRef.current
      if (stage) {
        // finito il testo iniziale la scena sale sotto le didascalie e si ingrandisce quanto lo spazio permette
        const fit = () => {
          const caps = capsRef.current
          const box = section.firstElementChild as HTMLElement | null
          if (!caps || !box) return { s: 1, y: 0 }
          const capH = Math.max(...Array.from(caps.children).map((c) => (c as HTMLElement).offsetHeight))
          const top = caps.offsetTop + capH + 14
          const wide = window.matchMedia('(min-width: 1024px)').matches
          const reserve = wide ? 14 : (barRef.current?.offsetHeight ?? 60) + 14
          const free = box.clientHeight - reserve - top
          const s = Math.max(1, Math.min(1.34, free / (stage.offsetHeight * 0.95), (window.innerWidth * 0.97) / stage.offsetWidth))
          // se avanza spazio in altezza (telefono), la scena si siede un po' più in basso invece di restare appesa alle didascalie
          const spare = Math.max(0, free - stage.offsetHeight * 0.95 * s)
          return { s, y: top - stage.offsetTop + spare * 0.4 }
        }
        gsap.set(stage, { transformOrigin: '50% 0%' })
        tl.to(stage, { scale: () => fit().s, y: () => fit().y, duration: sc(0.9), ease: 'power1.inOut' }, sc(0.3))
      }
      tl.fromTo(q('[data-rail-line]'), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
      tl.to({}, { duration: 0 }, 1) // la timeline dura esattamente 1
      apply(0)
      // i font cambiano l'altezza delle didascalie: si rimisura appena sono pronti
      let alive = true
      void document.fonts.ready.then(() => {
        if (alive) ScrollTrigger.refresh()
      })
      return () => {
        alive = false
        morph.current = 0
        setStep(0)
      }
    })
    return () => mm.revert()
  }, [story])

  const toggle = () => setMode((m) => (m === 'code' ? 'business' : 'code'))

  return (
    <section ref={sectionRef} id="top" className="relative" style={story ? { height: `calc(100svh * ${1 + LEN})` } : undefined}>
      <div className={`relative overflow-hidden bg-bg ${story ? 'sticky top-0 h-svh' : 'lg:h-[100svh] lg:min-h-[680px]'}`}>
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

        <div
          className={`relative z-10 mx-auto flex w-full max-w-[1500px] flex-col items-center px-6 pt-24 text-center md:px-10 md:pt-[6.2rem] ${
            story ? 'h-full pb-0' : 'pb-16 lg:h-full lg:pb-0'
          }`}
        >
          {/* TESTO */}
          <div ref={textRef} className="flex flex-col items-center will-change-transform">
            <h1
              className="display text-[clamp(2.3rem,4.5vw,4.3rem)] leading-[1] text-ink short:text-[clamp(2rem,3.8vw,3.4rem)]"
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
            <p
              data-hero-in
              className="mt-4 max-w-[40rem] text-[0.98rem] leading-relaxed text-muted short:mt-3 short:text-[0.92rem] max-lg:short:hidden md:mt-5 md:text-[1.08rem]"
            >
              Consulente business e informatico in Calabria. Strategia, siti, software su misura e marketing: un solo interlocutore, dall&apos;idea al sistema.
            </p>
          </div>

          {story && (
            <p className="sr-only">
              Scorrendo, il ritratto si trasforma in capitoli: un grafico di crescita, un sito web, un gestionale su misura, un&apos;app, una chat con ChatGPT e Claude collegati
              agli strumenti, e infine i risultati: più richieste, più fatturato dal sito e ore di lavoro liberate.
            </p>
          )}

          {/* DIDASCALIE della storia */}
          {story && (
            <div ref={capsRef} className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 md:top-[6.2rem] md:px-10" aria-hidden>
              {CAPTIONS.map((c) => (
                <div key={c.id} data-win={c.win.join(',')} data-kind="cap" className="invisible absolute inset-x-0 text-center opacity-0">
                  <p className="display text-[clamp(1.55rem,3.9vw,3.7rem)] leading-[1.02] text-ink short:text-[clamp(1.4rem,3.4vw,3rem)]">{c.a}</p>
                  <p className="display text-[clamp(1.55rem,3.9vw,3.7rem)] leading-[1.02] text-ink/35 short:text-[clamp(1.4rem,3.4vw,3rem)]">{c.b}</p>
                </div>
              ))}
            </div>
          )}

          {/* RITRATTO / SCENA */}
          <div
            ref={stageRef}
            className="relative mt-3 w-[min(92vw,calc((100svh-20rem)/1.064),720px)] will-change-transform [container-type:inline-size] short:w-[min(92vw,calc((100svh-15.5rem)/1.064),720px)] md:mt-4 lg:min-w-[300px]"
          >
            {/* token che orbitano */}
            <div data-tokens className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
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
                <AsciiPortrait mode={mode} ready={loaderDone} progress={morph} />
                <div data-bottom-fade className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-bg via-bg/75 to-transparent" aria-hidden />
              </div>
            </div>

            {/* fumetto + firma: sfumano all'inizio dello scroll */}
            <div data-fade-early className="pointer-events-none absolute inset-0">
              {/* fumetto (fuori dal livello inclinato: non si muove sotto il mouse) */}
              <button
                type="button"
                data-hero-in
                onClick={toggle}
                data-cursor={mode === 'code' ? 'Business' : 'Codice'}
                className="pointer-events-auto absolute right-[2%] top-[14%] z-20 flex items-center gap-2.5 rounded-2xl rounded-bl-sm border-2 border-ink bg-bg px-4 py-2.5 text-left shadow-[4px_4px_0_0_#080B14] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#080B14] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_0_#080B14]"
                aria-label="Cambia modalità del ritratto"
              >
                <span className="text-[0.95rem] font-semibold leading-tight text-ink">{mode === 'code' ? 'Ciao, sono Marco' : 'Parliamo di numeri?'}</span>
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

            {/* etichette dei capitoli: appaiono quando la scena è composta */}
            {story && (
              <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
                {CHIPS.map(({ key, label, Icon, tone }) => (
                  <div
                    key={key}
                    data-win="0.8,0.95,1.05,1.2"
                    data-kind="chip"
                    className="invisible absolute opacity-0"
                    style={{ left: `${CHART_ANCHORS[key].x * 100}%`, top: `${CHART_ANCHORS[key].y * 100}%` }}
                  >
                    <span className={chipCls}>
                      <Icon className={`h-3 w-3 ${tone}`} />
                      {label}
                    </span>
                  </div>
                ))}
                {Object.entries(STAGE_CHIPS).flatMap(([k, list]) =>
                  list.map((c) => (
                    <div
                      key={`${k}-${c.label}`}
                      data-win={`${Number(k) - 0.2},${Number(k) - 0.05},${Number(k) + 0.05},${Number(k) + 0.2}`}
                      data-kind="chip"
                      className="invisible absolute opacity-0"
                      style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }}
                    >
                      <span className={`${chipCls} ${c.tone === 'signal' ? '!border-signal/40 text-signal' : ''}`}>{c.label}</span>
                    </div>
                  ))
                )}

                {/* i risultati: tre numeri dentro le schede disegnate dalle particelle */}
                {RESULT_CARDS.map((c, i) => (
                  <div
                    key={KPIS[i].label}
                    data-win={`${LAST - 0.55},${LAST - 0.35},99,100`}
                    data-kind="fade"
                    className="invisible absolute left-[11%] flex w-[42%] flex-col justify-center text-left opacity-0"
                    style={{ top: `${c.top * 100}%`, height: `${c.height * 100}%` }}
                  >
                    <span className="font-mono text-[clamp(8px,1.9cqw,11px)] uppercase tracking-[0.14em] text-ink/55">{KPIS[i].label}</span>
                    <span className="display text-[clamp(20px,8.2cqw,60px)] leading-[1.02] text-ink">{KPIS[i].value}</span>
                    <span className="font-mono text-[clamp(8px,1.8cqw,10.5px)] text-ink/50">{KPIS[i].sub}</span>
                  </div>
                ))}
                <p
                  data-win={`${LAST - 0.55},${LAST - 0.35},99,100`}
                  data-kind="fade"
                  className="invisible absolute inset-x-0 top-[88%] px-[6%] text-center font-mono text-[clamp(8px,1.7cqw,10px)] uppercase tracking-[0.12em] text-ink/40 opacity-0"
                >
                  Scenario realistico del simulatore · stima, non una promessa
                </p>
              </div>
            )}
          </div>

          {/* BARRA INFERIORE */}
          <div
            ref={barRef}
            className={`flex w-full flex-col items-center gap-5 lg:absolute lg:inset-x-10 lg:bottom-7 lg:mt-0 lg:w-auto lg:flex-row lg:items-end lg:justify-between lg:gap-8 ${
              story ? 'absolute inset-x-0 bottom-4 px-4' : 'mt-6'
            }`}
          >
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
              <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
                <div data-win={story ? `-9,-8,${LAST - 0.65},${LAST - 0.45}` : undefined} data-kind="fade">
                  <MagneticButton
                    href="#lavori"
                    onClick={(e) => scrollTo('lavori', e)}
                    className="rounded-full border border-ink/20 bg-bg/70 px-6 py-3 text-[0.92rem] font-semibold text-ink backdrop-blur transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                  >
                    Guarda i lavori
                  </MagneticButton>
                </div>
                {story && (
                  <div data-win={`${LAST - 0.5},${LAST - 0.3},99,100`} data-kind="cta" className="invisible opacity-0 lg:hidden">
                    <button
                      type="button"
                      onClick={() => scrollTo('simulatore')}
                      className="group flex items-center gap-3 rounded-full bg-accent py-3 pl-6 pr-2.5 text-[0.92rem] font-semibold text-white shadow-[0_14px_40px_-14px_rgba(35,65,245,0.7)] transition-colors hover:bg-ink"
                    >
                      Quanto puoi risparmiare?
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink">
                        <ArrowDown className="h-4 w-4" />
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div data-bar-fade className="hidden lg:block">
              <div data-hero-in>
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
            </div>

            <div data-bar-fade className="hidden lg:block">
              <div data-hero-in className="flex items-center gap-6 font-mono text-[0.72rem] uppercase tracking-[0.18em] text-ink/55 lg:flex">
                <span>Calabria · {time || '--:--'}</span>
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

            {story && (
              <div data-win={`${LAST - 0.5},${LAST - 0.3},99,100`} data-kind="cta" className="invisible absolute bottom-0 right-0 hidden opacity-0 lg:block">
                <button
                  type="button"
                  onClick={() => scrollTo('simulatore')}
                  className="group flex items-center gap-3 rounded-full bg-accent py-3 pl-6 pr-2.5 text-[0.92rem] font-semibold text-white shadow-[0_14px_40px_-14px_rgba(35,65,245,0.7)] transition-colors hover:bg-ink"
                >
                  Quanto puoi risparmiare?
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink">
                    <ArrowDown className="h-4 w-4" />
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* guida della storia: dove sei */}
        {story && (
          <div className="pointer-events-none absolute inset-y-0 left-8 z-10 hidden items-center lg:flex xl:left-10" aria-hidden>
            <div className="relative flex flex-col gap-5 border-l border-ink/10 py-1 pl-4 short:gap-3">
              <span data-rail-line className="absolute -left-px top-0 h-full w-px origin-top bg-accent" />
              {RAIL.map((label, i) => (
                <div
                  key={label}
                  className={`flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.18em] transition-colors duration-300 ${
                    step === i ? 'text-ink' : 'text-ink/30'
                  }`}
                >
                  <span className={step === i ? 'text-accent' : ''}>0{i + 1}</span>
                  {label}
                </div>
              ))}
            </div>
          </div>
        )}
        {story && (
          <div className="pointer-events-none absolute right-2.5 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-2 lg:hidden" aria-hidden>
            {RAIL.map((label, i) => (
              <span key={label} className={`block rounded-full transition-all duration-300 ${step === i ? 'h-4 w-1 bg-accent' : 'h-1 w-1 bg-ink/25'}`} />
            ))}
          </div>
        )}

        {/* invito a scorrere */}
        <div data-scroll-hint className="pointer-events-none absolute inset-y-0 right-8 z-10 hidden items-center lg:flex xl:right-10" aria-hidden>
          <div className="flex flex-col items-center gap-3 font-mono text-[0.66rem] uppercase tracking-[0.3em] text-ink/40">
            <span className="[writing-mode:vertical-rl]">Scorri</span>
            <span className="h-10 w-px animate-pulse bg-ink/30" />
          </div>
        </div>
      </div>
    </section>
  )
}
