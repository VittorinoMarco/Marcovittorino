import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ExternalLink } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  groupLabel,
  portfolioProjects,
  projectMatchesFilter,
  type PortfolioProject,
  type PortfolioFilter,
} from '@/data/projects'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { useGSAP } from '@/hooks/useGSAP'
import { pageVariants } from '@/utils/animations'

gsap.registerPlugin(ScrollTrigger)

const filters: { id: PortfolioFilter; label: string }[] = [
  { id: 'tutti', label: 'Tutti' },
  { id: 'siti', label: 'Siti realizzati' },
  { id: 'progetti-e-prodotti', label: 'Progetti e prodotti' },
]

function ProjectCard({ project }: { project: PortfolioProject }) {
  const canLink = Boolean(project.href && project.status === 'live')
  const badge = groupLabel(project.group)

  const inner = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-accent/15 via-surface to-bg">
        <span className="absolute bottom-4 left-4 rounded-full border border-border/60 bg-bg/90 px-3 py-1 text-[0.65rem] uppercase tracking-wider text-accent">
          {badge}
        </span>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl text-text md:text-2xl">{project.title}</h3>
          {canLink ? (
            <ExternalLink className="mt-1 h-5 w-5 shrink-0 text-muted" aria-hidden />
          ) : null}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">{project.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.tags.map((t) => (
            <span key={t} className="rounded-full border border-border px-2 py-0.5 text-xs text-muted">
              {t}
            </span>
          ))}
        </div>
        {project.status === 'soon' && (
          <p className="mt-4 text-xs uppercase tracking-wider text-accent">In arrivo</p>
        )}
        {project.status === 'private' && (
          <p className="mt-4 text-xs uppercase tracking-wider text-muted">Progetto privato</p>
        )}
      </div>
    </>
  )

  const className =
    'group relative block overflow-hidden rounded-2xl border border-border bg-bg/80 transition-shadow hover:border-accent/40 hover:shadow-lg'

  if (canLink) {
    return (
      <motion.a
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        data-cursor-hover
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.3 }}
      >
        {inner}
      </motion.a>
    )
  }

  return (
    <motion.div className={`${className} cursor-default opacity-90`} whileHover={{ scale: 1.005 }}>
      {inner}
    </motion.div>
  )
}

function ProjectGrid({
  projects,
  gridRef,
}: {
  projects: PortfolioProject[]
  gridRef: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <div ref={gridRef} className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  )
}

function animateGridIn(gridEl: HTMLElement | null) {
  if (!gridEl) return
  const cards = gsap.utils.toArray<HTMLElement>(gridEl.children)
  gsap.fromTo(
    cards,
    { y: 48, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.6,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: gridEl,
        start: 'top 85%',
        once: true,
      },
    }
  )
}

export default function Portfolio() {
  const [filter, setFilter] = useState<PortfolioFilter>('tutti')
  const gridRef = useRef<HTMLDivElement>(null)
  const gridSitiRef = useRef<HTMLDivElement>(null)
  const gridProdottiRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(
    () => portfolioProjects.filter((p) => projectMatchesFilter(p, filter)),
    [filter]
  )

  const siti = useMemo(
    () => portfolioProjects.filter((p) => p.group === 'siti'),
    []
  )
  const prodotti = useMemo(
    () => portfolioProjects.filter((p) => p.group === 'progetti-e-prodotti'),
    []
  )

  useGSAP(() => {
    if (filter === 'tutti') {
      animateGridIn(gridSitiRef.current)
      animateGridIn(gridProdottiRef.current)
    } else {
      animateGridIn(gridRef.current)
    }
  }, [filter])

  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen bg-bg pb-24 pt-28 md:pt-32"
    >
      <HelmetSEO
        title="Portfolio — Marco Vittorino | Siti web e progetti"
        description="Siti realizzati per clienti, prodotti SaaS e software: portfolio di Marco Vittorino."
        canonical="https://marcovittorino.com/portfolio"
      />

      {/* Un solo blocco hero: niente box né overlay a contrasto */}
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="border-b border-border/80 pb-10 md:pb-12">
          <p className="text-[0.75rem] font-medium uppercase tracking-[0.2em] text-muted">Lavori</p>
          <h1 className="mt-3 font-serif text-[clamp(2.5rem,9vw,5.5rem)] leading-[1.05] tracking-tight text-text">
            Portfolio
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
            Siti e piattaforme per i clienti, più progetti e prodotti software sviluppati in proprio.
          </p>

          <div
            className="mt-10 flex flex-wrap gap-2 border-b border-border/60 pb-px md:gap-0"
            role="tablist"
            aria-label="Filtra portfolio"
          >
            {filters.map((f) => {
              const active = filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`relative -mb-px border-b-2 px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] transition md:px-5 md:text-sm ${
                    active
                      ? 'border-accent text-text'
                      : 'border-transparent text-muted hover:text-text'
                  }`}
                  data-cursor-hover
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        </div>

        {filter === 'tutti' ? (
          <div className="mt-12 space-y-16 md:mt-16 md:space-y-20">
            <section aria-labelledby="sec-siti">
              <div className="mb-8 md:mb-10">
                <h2 id="sec-siti" className="font-serif text-2xl text-text md:text-3xl">
                  Siti realizzati
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-muted">
                  Vetrine, landing e presenze digitali costruite per clienti.
                </p>
              </div>
              <ProjectGrid projects={siti} gridRef={gridSitiRef} />
            </section>

            <section aria-labelledby="sec-prodotti" className="border-t border-border/60 pt-16 md:pt-20">
              <div className="mb-8 md:mb-10">
                <h2 id="sec-prodotti" className="font-serif text-2xl text-text md:text-3xl">
                  Progetti e prodotti
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-muted">
                  Software, ERP, SaaS e sperimentazioni interne.
                </p>
              </div>
              <ProjectGrid projects={prodotti} gridRef={gridProdottiRef} />
            </section>
          </div>
        ) : (
          <div className="mt-12 md:mt-14">
            <ProjectGrid projects={filtered} gridRef={gridRef} />
          </div>
        )}
      </div>
    </motion.main>
  )
}
