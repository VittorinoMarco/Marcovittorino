import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { IconGitHub, IconLinkedIn } from '@/components/icons/SocialIcons'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { FadeUp, RevealWords } from '@/components/ui/Reveal'
import { Link } from 'react-router-dom'
import { SITE, STATS as SITE_STATS } from '@/data/site'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { value: SITE_STATS.sites, suffix: '+', label: 'Siti realizzati' },
  { value: SITE_STATS.clients, suffix: '+', label: 'Clienti seguiti' },
  { value: SITE_STATS.years, suffix: '+', label: 'Anni di esperienza' },
]

const PRINCIPLES = [
  ['Prima il business, poi il codice.', 'Ogni scelta tecnica deve avere un perché economico.'],
  ['Un solo interlocutore.', 'Niente passaggi di mano tra consulente, agenzia e sviluppatore.'],
  ['Ciò che non si misura non migliora.', 'Obiettivi chiari e numeri leggibili, fin dal primo giorno.'],
]

const STACK = ['React', 'TypeScript', 'Node.js', 'PocketBase', 'Supabase', 'WordPress', 'Tailwind', 'GSAP', 'SEO', 'AI & automazione']

export function About() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const nums = root.querySelectorAll<HTMLElement>('[data-count]')
    nums.forEach((el) => {
      const target = Number(el.dataset.count)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = String(target)
        return
      }
      const o = { v: 0 }
      gsap.to(o, {
        v: target,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = String(Math.round(o.v))
        },
      })
    })
  }, [])

  return (
    <section ref={ref} id="chi-sono" className="relative bg-bg py-28 md:py-40">
      <div className="mx-auto max-w-[1500px] px-6 md:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.22fr_1fr] lg:gap-16">
          <div className="flex items-start gap-3">
            <span className="eyebrow text-accent">06</span>
            <span className="eyebrow text-ink/50">Chi sono</span>
          </div>

          <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
            <div>
              <RevealWords
                text="Metà *consulente,* metà sviluppatore. Sempre dalla parte del tuo business."
                className="display text-[clamp(2.1rem,4.2vw,3.9rem)] text-ink"
              />
              <FadeUp className="mt-8 space-y-5 text-[1.05rem] leading-relaxed text-muted">
                <p>
                  Sono <strong className="font-semibold text-ink">Marco Vittorino</strong>, consulente business e
                  informatico in {SITE.city}. Lavoro con aziende, startup e professionisti per trasformare gli obiettivi
                  di crescita in sistemi concreti: siti ad alte prestazioni, gestionali su misura, prodotti SaaS e
                  strategie di marketing.
                </p>
                <p>
                  Parlo la lingua del titolare e quella dello sviluppatore, e faccio in modo che si capiscano. Per questo
                  strategia e tecnologia, nel mio lavoro, non sono mai separate.
                </p>
              </FadeUp>
              <FadeUp className="mt-9 flex flex-wrap items-center gap-3">
                <MagneticButton
                  to="/contatti"
                  data-cursor="Scrivimi"
                  className="group gap-3 rounded-full bg-ink py-2.5 pl-6 pr-2.5 text-[0.95rem] font-semibold text-bg transition-colors hover:bg-accent"
                >
                  Scrivimi
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg text-ink transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </MagneticButton>
                <Link
                  to="/chi-sono"
                  data-cursor="Apri"
                  className="rounded-full border border-ink/20 px-6 py-3 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                >
                  La mia storia
                </Link>
                {[
                  [IconLinkedIn, SITE.socials.linkedin, 'LinkedIn'],
                  [IconGitHub, SITE.socials.github, 'GitHub'],
                ].map(([Icon, href, label]) => {
                  const I = Icon as typeof IconLinkedIn
                  return (
                    <a
                      key={label as string}
                      href={href as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label as string}
                      className="flex h-[3.1rem] w-[3.1rem] items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                    >
                      <I className="h-[18px] w-[18px]" />
                    </a>
                  )
                })}
              </FadeUp>
            </div>

            {/* bento */}
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-3">
              {STATS.map((s) => (
                <FadeUp key={s.label} className="rounded-3xl border border-ink/12 bg-surface p-5">
                  <p className="display text-[clamp(2.4rem,4vw,3.6rem)] text-ink">
                    <span data-count={s.value}>0</span>
                    <span className="accent-serif text-accent">{s.suffix}</span>
                  </p>
                  <p className="mt-2 text-[0.85rem] leading-snug text-muted">{s.label}</p>
                </FadeUp>
              ))}

              <FadeUp className="rounded-3xl bg-ink p-6 text-bg sm:col-span-3">
                <p className="eyebrow mb-5 text-bg/50">Come lavoro</p>
                <ul className="space-y-4">
                  {PRINCIPLES.map(([t, d], i) => (
                    <li key={t} className="grid grid-cols-[2rem_1fr] gap-2">
                      <span className="font-mono text-sm text-accent-light">0{i + 1}</span>
                      <div>
                        <p className="font-semibold leading-snug">{t}</p>
                        <p className="mt-0.5 text-[0.9rem] text-bg/60">{d}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </FadeUp>

              <FadeUp className="rounded-3xl border border-ink/12 p-6 sm:col-span-3">
                <p className="eyebrow mb-4 text-ink/45">Strumenti con cui costruisco</p>
                <div className="flex flex-wrap gap-2">
                  {STACK.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-ink/15 px-3.5 py-1.5 font-mono text-[0.72rem] text-ink/75 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-bg"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </FadeUp>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
