import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ExternalLink } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  portfolioProjects,
  projectMatchesFilter,
  type PortfolioProject,
} from '@/data/projects'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { useGSAP } from '@/hooks/useGSAP'
import { pageVariants } from '@/utils/animations'

gsap.registerPlugin(ScrollTrigger)

const filters = [
  { id: 'tutti' as const, label: 'Tutti' },
  { id: 'siti' as const, label: 'Siti Web' },
  { id: 'erp' as const, label: 'Software & ERP' },
  { id: 'saas' as const, label: 'SaaS' },
]

function ProjectCard({ project }: { project: PortfolioProject }) {
  const canLink = Boolean(project.href && project.status === 'live')
  const inner = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-accent/20 via-border to-bg">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(192,57,43,0.25),transparent_55%)]" />
        <span className="absolute bottom-4 left-4 rounded-full bg-bg/80 px-3 py-1 text-[0.65rem] uppercase tracking-wider text-accent">
          {project.category}
        </span>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-2xl text-text">{project.title}</h3>
          {canLink ? (
            <ExternalLink className="mt-1 h-5 w-5 shrink-0 text-muted" aria-hidden />
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted">{project.description}</p>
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
    'group relative block overflow-hidden rounded-2xl border border-border bg-bg/80 transition-shadow hover:border-accent/50 hover:shadow-lg'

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

export default function Portfolio() {
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('tutti')
  const gridRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(
    () => portfolioProjects.filter((p) => projectMatchesFilter(p, filter)),
    [filter]
  )

  useGSAP(() => {
    const grid = gridRef.current
    if (!grid) return
    const cards = gsap.utils.toArray<HTMLElement>(grid.children)
    gsap.fromTo(
      cards,
      { y: 64, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: grid,
          start: 'top 82%',
          once: true,
        },
      }
    )
  }, [filter])

  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pb-24 pt-32"
    >
      <HelmetSEO
        title="Portfolio — Marco Vittorino | Progetti web, SaaS e ERP"
        description="Selezione di progetti: siti web, ERP, SaaS e piattaforme digitali sviluppate per far crescere il business."
        canonical="https://marcovittorino.com/portfolio"
      />
      <section className="relative overflow-hidden px-6 md:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(192,57,43,0.2),transparent_50%)]" />
        <div className="grain-bg relative mx-auto max-w-[1400px] py-16">
          <h1 className="font-serif text-[clamp(3rem,12vw,8rem)] leading-none tracking-tight text-text">
            Portfolio
          </h1>
          <p className="mt-6 max-w-xl text-muted">
            Una selezione di lavori tra siti web, software gestionale e prodotti SaaS.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="flex flex-wrap gap-3 border-b border-border pb-8">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-5 py-2 text-sm font-medium uppercase tracking-wider transition ${
                filter === f.id
                  ? 'bg-accent text-text'
                  : 'border border-border text-muted hover:border-accent hover:text-text'
              }`}
              data-cursor-hover
            >
              {f.label}
            </button>
          ))}
        </div>

        <div ref={gridRef} className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>
    </motion.main>
  )
}
