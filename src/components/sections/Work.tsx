import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { CountUp } from '@/components/mockups/Mockups'
import { ProjectCover } from '@/components/work/ProjectCover'
import { RevealWords } from '@/components/ui/Reveal'
import { projects, type Project } from '@/data/projects'
import { STATS } from '@/data/site'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

type Skin = { bg: string; fg: string; sub: string; chip: string; accent: string }
const light = (bg: string, fg: string, accent: string): Skin => ({ bg, fg, sub: `${fg}B3`, chip: `${fg}40`, accent })

const SKINS: Record<string, Skin> = {
  spiritoalchemico: light('#0C2A40', '#F4EBDD', '#E7B04B'),
  'erp-spirito': light('#2B0F1C', '#F6EEE6', '#E7B04B'),
  workhub: light('#0E1322', '#F2F0EB', '#FF5A2C'),
  lumenmaris: light('#EADFD2', '#1B2438', '#A35B6E'),
  lifeos: light('#1D1A22', '#F2F0EB', '#FFD9CC'),
  salu: light('#1B1730', '#F2F0EB', '#D9C5F5'),
  veraitalia: light('#23251A', '#F2EBDD', '#C8B572'),
}

const ORDER = ['spiritoalchemico', 'workhub', 'lumenmaris', 'erp-spirito', 'lifeos', 'salu', 'veraitalia']
const ITEMS = ORDER.map((id) => projects.find((p) => p.id === id)).filter((p): p is Project => Boolean(p))

export function Work() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const wraps = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-wrap]'))
      wraps.forEach((w, i) => {
        const next = wraps[i + 1]
        const card = w.querySelector('[data-card]')
        if (next && card) {
          gsap.to(card, {
            scale: 0.92,
            filter: 'brightness(0.55)',
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 18%', scrub: true },
          })
        }
        const cover = w.querySelector('[data-cover]')
        if (cover) {
          gsap.fromTo(
            cover,
            { yPercent: 12, rotate: 1.4, scale: 0.94 },
            { yPercent: -3, rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'top 15%', scrub: true } }
          )
        }
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} id="lavori" className="relative bg-bg pb-28 pt-28 md:pb-44 md:pt-40">
      <div className="mx-auto max-w-[1500px] px-6 md:px-10">
        <div className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-[0.22fr_1fr] lg:gap-16">
          <div className="flex items-start gap-3">
            <span className="eyebrow text-accent">05</span>
            <span className="eyebrow text-ink/50">Lavori selezionati</span>
          </div>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <RevealWords
              text="Siti, gestionali e *prodotti* che stanno in piedi da soli."
              className="display max-w-3xl text-[clamp(2.2rem,5vw,4.6rem)] text-ink"
            />
            <div className="flex items-center gap-6">
              <div>
                <p className="display text-[clamp(2.6rem,5vw,4.4rem)] leading-none text-accent">
                  <CountUp to={STATS.sites} suffix="+" duration={2200} />
                </p>
                <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink/55">siti realizzati</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          {ITEMS.map((p, i) => {
            const skin = SKINS[p.id] ?? SKINS.workhub
            return (
              <div
                key={p.id}
                data-wrap
                className="lg:sticky"
                style={{ top: `calc(5.5rem + ${i * 12}px)`, paddingBottom: 'clamp(1rem, 12vh, 7rem)' }}
              >
                <article
                  data-card
                  className="group/card relative grid overflow-hidden rounded-[2rem] will-change-transform lg:min-h-[68vh] lg:grid-cols-[0.82fr_1.18fr]"
                  style={{ background: skin.bg, color: skin.fg }}
                >
                  <div className="flex flex-col justify-between gap-10 p-7 md:p-10 lg:p-12">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm" style={{ color: skin.sub }}>
                        0{i + 1} / 0{ITEMS.length}
                      </span>
                      <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em]" style={{ color: skin.sub }}>
                        {p.private ? 'Progetto riservato' : p.soon ? 'Presto online' : p.category.split('·')[0]?.trim()}
                      </span>
                    </div>
                    <div>
                      <h3 className="display text-[clamp(2.1rem,4vw,3.8rem)]">{p.title}</h3>
                      <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed" style={{ color: skin.sub }}>
                        {p.blurb}
                      </p>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {p.tags.map((t) => (
                          <span key={t} className="rounded-full border px-3 py-1 font-mono text-[0.68rem]" style={{ borderColor: skin.chip, color: skin.sub }}>
                            {t}
                          </span>
                        ))}
                      </div>
                      {p.url ? (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="Apri"
                          className="group mt-8 inline-flex items-center gap-3 rounded-full py-2.5 pl-6 pr-2.5 text-[0.95rem] font-semibold transition-transform hover:-translate-y-0.5"
                          style={{ background: skin.fg, color: skin.bg }}
                        >
                          Apri il sito
                          <span className="flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45" style={{ background: skin.bg, color: skin.fg }}>
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="relative min-h-[300px] overflow-hidden p-5 md:p-8 lg:p-10">
                    <div
                      className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
                      style={{ background: skin.accent }}
                      aria-hidden
                    />
                    <div data-cover className="relative aspect-[16/11] w-full will-change-transform lg:aspect-auto lg:h-full lg:min-h-[420px]">
                      <ProjectCover p={p} />
                    </div>
                    {!p.image ? (
                      <span className="absolute bottom-3 right-5 font-mono text-[0.58rem] uppercase tracking-[0.18em]" style={{ color: skin.sub }}>
                        Anteprima illustrativa
                      </span>
                    ) : null}
                  </div>
                </article>
              </div>
            )
          })}

          <Link
            to="/portfolio"
            data-cursor="Apri"
            className="group relative mt-4 flex items-center justify-between overflow-hidden rounded-[2rem] bg-ink px-8 py-10 text-bg md:px-14 md:py-14"
          >
            <span className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" aria-hidden />
            <span className="relative">
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-bg/60">{projects.length} progetti</span>
              <span className="display mt-2 block text-[clamp(2rem,5vw,4.4rem)]">Tutto il portfolio</span>
            </span>
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-bg text-ink transition-transform duration-500 group-hover:rotate-45 md:h-20 md:w-20">
              <ArrowUpRight className="h-6 w-6 md:h-8 md:w-8" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
