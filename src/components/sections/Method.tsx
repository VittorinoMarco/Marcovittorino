import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'
import { RevealWords } from '@/components/ui/Reveal'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

function GlyphListen() {
  return (
    <div className="flex h-24 items-end gap-1.5">
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="w-1.5 origin-bottom rounded-full bg-bg"
          style={{
            height: `${30 + ((i * 37) % 70)}%`,
            animation: `bars ${1.1 + (i % 5) * 0.18}s ease-in-out ${i * 0.07}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

function GlyphAnalyze() {
  return (
    <svg viewBox="0 0 180 96" className="h-24 w-44 text-bg" fill="none">
      <path d="M4 80 L34 58 L62 66 L92 30 L122 44 L176 8" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeDasharray="6 6" style={{ animation: 'dash 1.4s linear infinite' }} />
      {[[34, 58], [62, 66], [92, 30], [122, 44], [176, 8]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" fill="currentColor" />
      ))}
      <circle cx="92" cy="30" r="11" stroke="#FF5A2C" strokeWidth="2" />
    </svg>
  )
}

function GlyphPlan() {
  return (
    <svg viewBox="0 0 180 96" className="h-24 w-44 text-bg" fill="none">
      <path d="M8 84 C 40 84, 40 48, 72 48 S 112 20, 172 14" stroke="currentColor" strokeWidth="2" strokeDasharray="5 6" style={{ animation: 'dash 1.6s linear infinite' }} />
      {[[8, 84], [72, 48], [172, 14]].map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r="7" fill={i === 2 ? '#FF5A2C' : 'currentColor'} />
        </g>
      ))}
    </svg>
  )
}

function GlyphBuild() {
  const lines = ['const sistema = {', '  sito: "veloce",', '  erp: "su misura",', '  dati: "misurati",', '}']
  return (
    <div className="font-mono text-[0.72rem] leading-[1.6] text-bg/90">
      {lines.map((l, i) => (
        <div key={l} className="overflow-hidden whitespace-nowrap" style={{ animation: `typeLine 0.9s steps(22) ${0.2 + i * 0.5}s both` }}>
          {l}
        </div>
      ))}
      <span className="inline-block h-3.5 w-1.5 translate-y-0.5 bg-bg" style={{ animation: 'blink 1s steps(1) infinite' }} />
    </div>
  )
}

function GlyphMeasure() {
  return (
    <svg viewBox="0 0 180 96" className="h-24 w-44 text-bg" fill="none">
      {[22, 38, 30, 56, 48, 74, 90].map((h, i) => (
        <rect key={i} x={8 + i * 24} y={96 - h} width="14" height={h} rx="3" fill={i === 6 ? '#FF5A2C' : 'currentColor'} opacity={i === 6 ? 1 : 0.35 + i * 0.09} />
      ))}
    </svg>
  )
}

type Step = { n: string; title: string; text: string; glyph: ReactNode }

const STEPS: Step[] = [
  {
    n: '01',
    title: 'Ascolto',
    text: 'Parto dal tuo business, non dalla tecnologia. Obiettivi, numeri, vincoli, clienti: capisco come lavori davvero prima di proporre qualsiasi cosa.',
    glyph: <GlyphListen />,
  },
  {
    n: '02',
    title: 'Analisi',
    text: 'Mappo processi, strumenti e dati. Trovo dove si perdono tempo e margine e cosa vale davvero la pena automatizzare.',
    glyph: <GlyphAnalyze />,
  },
  {
    n: '03',
    title: 'Progetto',
    text: 'Una roadmap chiara: priorità, tempi e budget. Prima i cambiamenti che spostano di più, in ordine di impatto.',
    glyph: <GlyphPlan />,
  },
  {
    n: '04',
    title: 'Costruzione',
    text: 'Sviluppo in prima persona, con rilasci rapidi e visibili: sito, software o automazione, provati su casi reali.',
    glyph: <GlyphBuild />,
  },
  {
    n: '05',
    title: 'Misura',
    text: 'Dati e KPI per capire cosa funziona. Si corregge, si migliora, si scala: il lavoro non finisce al lancio.',
    glyph: <GlyphMeasure />,
  },
]

export function Method() {
  const ref = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const root = ref.current
    const track = trackRef.current
    if (!root || !track) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => track.scrollWidth - window.innerWidth + 120
      gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.querySelector('[data-pin]'),
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`
          },
        },
      })
      gsap.utils.toArray<HTMLElement>(track.querySelectorAll('[data-step]')).forEach((el) => {
        gsap.fromTo(
          el.querySelector('[data-num]'),
          { yPercent: 40, opacity: 0.2 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: el, containerAnimation: undefined, start: 'left 90%', toggleActions: 'play none none none' },
          }
        )
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} id="metodo" className="relative bg-accent text-bg">
      <div data-pin className="relative flex flex-col justify-center overflow-hidden py-24 lg:h-screen lg:pb-[clamp(1rem,3vh,2rem)] lg:pt-[clamp(4.5rem,9vh,6rem)]">
        <div className="absolute inset-0 grain grain-light" aria-hidden />
        <div className="absolute inset-x-0 top-0 hidden h-[3px] bg-bg/20 lg:block">
          <div ref={barRef} className="h-full origin-left scale-x-0 bg-bg" />
        </div>

        <div className="relative z-10 mx-auto mb-10 w-full max-w-[1500px] px-6 md:px-10 lg:mb-[clamp(.75rem,4vh,3.5rem)]">
          <div className="flex items-center gap-3">
            <span className="eyebrow text-bg">04</span>
            <span className="eyebrow text-bg/65">Il metodo</span>
          </div>
          <RevealWords
            text="Cinque passi, dal *capire* al misurare."
            className="display mt-5 max-w-4xl text-[clamp(1.9rem,min(5vw,8.5vh),4.6rem)] lg:mt-[clamp(.4rem,2vh,1.25rem)]"
            accentClass="accent-serif text-bg"
          />
        </div>

        <div
          ref={trackRef}
          className="relative z-10 flex gap-5 overflow-x-auto px-6 pb-4 [scroll-snap-type:x_mandatory] scroll-pl-6 no-scrollbar md:scroll-pl-10 md:px-10 lg:w-max lg:gap-7 lg:overflow-visible lg:px-[max(2.5rem,calc((100vw-1500px)/2+2.5rem))] lg:pb-0"
        >
          {STEPS.map((s) => (
            <article
              key={s.n}
              data-step
              className="relative flex min-h-[420px] lg:min-h-[260px] w-[82vw] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[2rem] border border-bg/25 bg-ink/20 p-7 backdrop-blur-sm md:w-[56vw] md:p-9 lg:h-[52vh] lg:w-[34vw] lg:max-w-[520px] lg:p-[clamp(1.1rem,3.2vh,2.25rem)]"
            >
              <div className="flex items-start justify-between">
                <span
                  data-num
                  className="display text-[clamp(3.2rem,min(9vw,14vh),8rem)] leading-none text-transparent [-webkit-text-stroke:1.5px_#F2F0EB]"
                >
                  {s.n}
                </span>
                <div className="max-w-[52%] overflow-hidden pt-3">{s.glyph}</div>
              </div>
              <div>
                <h3 className="display text-[clamp(1.5rem,min(3vw,4.8vh),2.8rem)]">{s.title}</h3>
                <p className="mt-3 max-w-md text-[1.02rem] leading-relaxed text-bg/80 short:lg:mt-1.5 short:lg:text-[.93rem] short:lg:leading-snug">{s.text}</p>
              </div>
            </article>
          ))}
          <div className="hidden w-[10vw] shrink-0 lg:block" aria-hidden />
        </div>
      </div>
    </section>
  )
}
