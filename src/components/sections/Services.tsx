import gsap from 'gsap'
import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const items = [
  {
    n: '01',
    title: 'Siti Web & Digital Presence',
    body:
      'Siti web custom ad alte performance, landing page, e-commerce. Progettati per convertire e posizionarsi su Google.',
  },
  {
    n: '02',
    title: 'Piattaforme & Software',
    body:
      'Sviluppo di piattaforme SaaS, gestionali ERP, applicazioni web su misura per automatizzare e scalare il business.',
  },
  {
    n: '03',
    title: 'Strategie di Business',
    body:
      'Analisi, consulenza e roadmap per far crescere il tuo business in modo strutturato e misurabile.',
  },
  {
    n: '04',
    title: 'Design & Marketing',
    body:
      'Brand identity, UI/UX, SEO, content strategy. Il collante che rende tutto più efficace — in supporto agli altri servizi.',
  },
]

export function Services() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const cards = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.service-card'))
    gsap.fromTo(
      cards,
      { y: 72, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          once: true,
        },
      }
    )
  }, [])

  return (
    <section ref={ref} className="relative border-y border-border bg-surface/50 py-24 md:py-32">
      <div className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 lg:block">
        <span className="text-[0.75rem] uppercase tracking-[0.25em] text-muted [writing-mode:vertical-rl]">
          02
        </span>
      </div>
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionLabel index="Cosa faccio" />
        <h2 className="mb-14 font-serif text-section text-text">Cosa faccio</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.n}
              className="service-card group relative overflow-hidden rounded-2xl border border-border bg-bg/60 p-8 transition-transform duration-300 hover:-translate-y-1 hover:border-accent/60"
            >
              <span className="text-sm font-medium text-accent">{item.n}</span>
              <h3 className="mt-4 font-serif text-2xl text-text md:text-3xl">{item.title}</h3>
              <p className="mt-4 text-muted leading-relaxed">{item.body}</p>
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
