import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cardVariants } from '@/utils/animations'
import { SectionLabel } from '@/components/ui/SectionLabel'

const featured = [
  {
    title: 'Siti Web per F&B',
    tag: 'Siti Web',
    desc: 'Siti web custom per ristoranti, pizzerie, hotel.',
    href: 'https://siti.marcovittorino.com',
    gradient: 'from-[#2a1212] to-bg',
  },
  {
    title: 'ERP Cantine & Olivicoltori',
    tag: 'Software & ERP',
    desc: 'Gestionale su misura per produttori e rivenditori.',
    href: 'https://erp.marcovittorino.com',
    gradient: 'from-[#1a1510] to-bg',
  },
  {
    title: 'Menu Veloci',
    tag: 'SaaS',
    desc: 'Piattaforma di menu digitali per locali.',
    href: 'https://menuveloci.it',
    gradient: 'from-[#151a22] to-bg',
  },
]

export function PortfolioPreview() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="pointer-events-none absolute left-0 top-1/2 hidden -translate-y-1/2 lg:block">
        <span className="pl-4 text-[0.75rem] uppercase tracking-[0.25em] text-muted [writing-mode:vertical-rl]">
          03
        </span>
      </div>
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionLabel index="Portfolio" />
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="font-serif text-section text-text">Progetti in evidenza</h2>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-accent hover:text-accent-light"
            data-cursor-hover
          >
            Vedi tutti i progetti
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {featured.map((p) => (
            <motion.a
              key={p.href}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              variants={cardVariants}
              initial="rest"
              whileHover="hover"
              className="group relative block overflow-hidden rounded-2xl border border-border bg-surface"
              data-cursor-hover
            >
              <div
                className={`relative aspect-[4/3] w-full bg-gradient-to-br ${p.gradient} transition-transform duration-500 group-hover:scale-[1.03]`}
              >
                <div className="absolute inset-0 flex items-center justify-center text-muted/40">Preview</div>
                <div className="absolute inset-0 flex items-center justify-center bg-bg/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="rounded-full border border-text px-5 py-2 text-sm font-semibold uppercase tracking-wider text-text">
                    Scopri →
                  </span>
                </div>
              </div>
              <div className="p-6">
                <span className="text-[0.7rem] uppercase tracking-[0.2em] text-accent">{p.tag}</span>
                <h3 className="mt-2 font-serif text-2xl text-text">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">{p.desc}</p>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
