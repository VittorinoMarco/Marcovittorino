import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Clock, Lock } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CountUp } from '@/components/mockups/Mockups'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { ShaderBackground } from '@/components/ui/ShaderBackground'
import { ProjectCover } from '@/components/work/ProjectCover'
import { FILTERS, matchesFilter, projects, type Project, type ProjectFilter } from '@/data/projects'
import { STATS } from '@/data/site'
import { useGSAP } from '@/hooks/useGSAP'
import { pageVariants } from '@/utils/animations'

gsap.registerPlugin(ScrollTrigger)

const SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7']

function ProjectCard({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  const onMove = (e: React.PointerEvent) => {
    const el = frameRef.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(el, { rotationY: x * 7, rotationX: -y * 6, transformPerspective: 1100, duration: 0.6, ease: 'power3.out' })
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const onLeave = () => {
    const el = frameRef.current
    if (el) gsap.to(el, { rotationY: 0, rotationX: 0, duration: 0.9, ease: 'power3.out' })
  }

  const body = (
    <>
      <div
        ref={frameRef}
        className="relative aspect-[16/11] w-full overflow-hidden rounded-[1.4rem] will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <ProjectCover p={p} />
        <span
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
          style={{ background: 'radial-gradient(420px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.18), transparent 60%)' }}
          aria-hidden
        />
        {p.private ? (
          <span className="absolute left-4 top-14 flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-bg backdrop-blur">
            <Lock className="h-3 w-3" /> Riservato
          </span>
        ) : p.soon ? (
          <span className="absolute left-4 top-14 flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-white">
            <Clock className="h-3 w-3" /> Presto online
          </span>
        ) : null}
        {!p.image ? (
          <span className="absolute bottom-3 right-4 rounded-full bg-black/35 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-white/80 backdrop-blur">
            Anteprima illustrativa
          </span>
        ) : null}
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bg/45">
            {String(i + 1).padStart(2, '0')} · {p.category}
          </p>
          <h3 className="display mt-2 text-[clamp(1.6rem,2.6vw,2.4rem)] text-bg transition-colors duration-300 group-hover/card:text-accent-light">
            {p.title}
          </h3>
          <p className="mt-2 max-w-[34rem] text-[0.95rem] leading-relaxed text-bg/60">{p.blurb}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.tags.map((t) => (
              <span key={t} className="rounded-full border border-bg/15 px-2.5 py-0.5 font-mono text-[0.64rem] text-bg/60">
                {t}
              </span>
            ))}
          </div>
        </div>
        {p.url ? (
          <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-bg/20 text-bg transition-all duration-500 group-hover/card:rotate-45 group-hover/card:border-accent-light group-hover/card:bg-accent group-hover/card:text-bg">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        ) : null}
      </div>
    </>
  )

  const cls = `group/card block ${SPANS[i % SPANS.length]} ${i % 2 === 1 ? 'lg:mt-24' : ''}`

  return (
    <div ref={ref} data-card className={cls} onPointerMove={onMove} onPointerLeave={onLeave}>
      {p.url ? (
        <a href={p.url} target="_blank" rel="noopener noreferrer" data-cursor="Apri" aria-label={`${p.title}: apri il sito`} className="block">
          {body}
        </a>
      ) : (
        <div>{body}</div>
      )}
    </div>
  )
}

export default function Portfolio() {
  const [filter, setFilter] = useState<ProjectFilter>('tutti')
  const rootRef = useRef<HTMLElement>(null)
  const list = useMemo(() => projects.filter((p) => matchesFilter(p, filter)), [filter])
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, projects.filter((p) => matchesFilter(p, f.id)).length])) as Record<ProjectFilter, number>,
    []
  )

  // titolo gigante: le lettere salgono in sequenza
  useGSAP(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-letter]', { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, delay: 0.25 })
      gsap.fromTo('[data-p-in]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.7 })
      gsap.to('[data-title]', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
      })
    })
    return () => mm.revert()
  }, [])

  // card: ingresso allo scroll, ricalcolato a ogni filtro
  useGSAP(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-card]', root).forEach((c, k) => {
        gsap.fromTo(
          c,
          { y: 70, opacity: 0, scale: 0.94, clipPath: 'inset(8% 6% 0% 6% round 28px)' },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            duration: 1.1,
            delay: (k % 2) * 0.08,
            ease: 'expo.out',
            scrollTrigger: { trigger: c, start: 'top 92%', once: true },
          }
        )
      })
    })
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => {
      window.clearTimeout(t)
      mm.revert()
    }
  }, [filter])

  const marquee = [...projects, ...projects].map((p) => p.title)

  return (
    <motion.main ref={rootRef} variants={pageVariants} initial="initial" animate="animate" exit="exit" className="min-h-screen bg-ink text-bg">
      <HelmetSEO
        title="Portfolio — Marco Vittorino | Siti web, branding e software"
        description="Siti web, branding e software realizzati da Marco Vittorino: e-commerce, ospitalità, ristorazione, ERP e SaaS."
        canonical="https://marcovittorino.com/portfolio"
      />

      {/* HERO */}
      <section data-hero className="relative flex min-h-[88svh] flex-col justify-end overflow-hidden pb-14 pt-32 md:pb-20">
        <div className="absolute inset-0 opacity-70" aria-hidden>
          <ShaderBackground />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink" aria-hidden />
        <div className="relative mx-auto w-full max-w-[1500px] px-6 md:px-10">
          <p data-p-in className="eyebrow mb-6 text-bg/60">Portfolio · selezione</p>
          <h1 data-title className="display text-[clamp(5rem,21vw,20rem)] leading-[0.82] tracking-[-0.05em]" aria-label="Lavori">
            {'Lavori'.split('').map((c, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
                <span data-letter className="inline-block will-change-transform">
                  {c}
                </span>
              </span>
            ))}
            <span className="accent-serif text-accent-light" aria-hidden>.</span>
          </h1>
          <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1fr_auto] md:items-end">
            <p data-p-in className="max-w-[38rem] text-[1.05rem] leading-relaxed text-bg/70 md:text-[1.2rem]">
              Siti, brand e software costruiti per aziende che vogliono lavorare meglio. Alcuni progetti sono riservati: li mostro solo come anteprima illustrativa.
            </p>
            <div data-p-in className="flex gap-10">
              {[
                [STATS.sites, '+', 'siti realizzati'],
                [projects.length, '', 'progetti qui'],
                [STATS.years, '+', 'anni di lavoro'],
              ].map(([n, s, l]) => (
                <div key={l as string}>
                  <p className="display text-[clamp(2rem,3.6vw,3.4rem)] leading-none">
                    <CountUp to={n as number} suffix={s as string} duration={2000} />
                  </p>
                  <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-bg/50">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NASTRO CON I NOMI */}
      <div className="overflow-hidden border-y border-bg/10 py-5" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {marquee.map((t, i) => (
            <span key={i} className="display flex items-center gap-10 text-[clamp(1.6rem,3vw,2.6rem)] text-transparent [-webkit-text-stroke:1px_rgba(242,240,235,0.45)]">
              {t}
              <i className="h-2 w-2 rounded-full bg-accent-light" />
            </span>
          ))}
        </div>
      </div>

      {/* FILTRI */}
      <section className="relative">
        <div className="sticky top-[5rem] z-30 border-b border-bg/10 bg-ink/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1500px] gap-2 overflow-x-auto px-6 py-3 no-scrollbar md:px-10">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] transition-colors ${
                  filter === f.id ? 'border-accent bg-accent text-bg' : 'border-bg/15 text-bg/65 hover:border-bg/40 hover:text-bg'
                }`}
              >
                {f.label}
                <span className={filter === f.id ? 'text-bg/70' : 'text-bg/35'}>{counts[f.id]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* GRIGLIA EDITORIALE */}
        <div className="mx-auto max-w-[1500px] px-6 py-14 md:px-10 md:py-20">
          <div key={filter} className="grid gap-x-10 gap-y-16 lg:grid-cols-12">
            {list.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CHIUSURA */}
      <section className="relative overflow-hidden border-t border-bg/10 py-28 md:py-40">
        <div className="relative mx-auto max-w-[1500px] px-6 md:px-10">
          <p className="eyebrow text-bg/55">Il prossimo?</p>
          <Link to="/contatti" data-cursor="Scrivimi" className="group mt-6 flex items-end justify-between gap-6">
            <span className="display text-[clamp(2.8rem,10vw,9rem)] leading-[0.9] transition-colors duration-500 group-hover:text-accent-light">
              Parliamone<span className="accent-serif text-accent-light">.</span>
            </span>
            <span className="mb-2 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-bg text-ink transition-transform duration-500 group-hover:rotate-45 md:h-28 md:w-28">
              <ArrowUpRight className="h-7 w-7 md:h-12 md:w-12" />
            </span>
          </Link>
        </div>
      </section>
    </motion.main>
  )
}
