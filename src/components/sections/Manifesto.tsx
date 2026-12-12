import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef } from 'react'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const TEXT =
  'Le aziende non hanno un problema di tecnologia. Hanno un problema di *decisioni.* Io lavoro nel punto in cui le due cose si incontrano: capisco dove il business perde tempo, margine e clienti, e *costruisco* il sistema che lo risolve.'

function tokens(text: string) {
  const out: { w: string; accent: boolean }[] = []
  text.split(/(\*[^*]+\*)/).forEach((seg) => {
    if (!seg) return
    const accent = seg.startsWith('*')
    ;(accent ? seg.slice(1, -1) : seg)
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w) => out.push({ w, accent }))
  })
  return out
}

export function Manifesto() {
  const ref = useRef<HTMLElement>(null)
  const words = tokens(TEXT)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll<HTMLElement>('[data-w]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(els, { opacity: 1 })
      return
    }
    gsap.fromTo(
      els,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: {
          trigger: root.querySelector('[data-text]'),
          start: 'top 78%',
          end: 'bottom 52%',
          scrub: 0.6,
        },
      }
    )
    gsap.fromTo(
      root.querySelectorAll('[data-fade]'),
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'expo.out',
        scrollTrigger: { trigger: root, start: 'top 70%', once: true },
      }
    )
  }, [])

  return (
    <section ref={ref} id="manifesto" className="relative bg-bg py-28 md:py-44">
      <div className="mx-auto max-w-[1500px] px-6 md:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.22fr_1fr] lg:gap-16">
          <div data-fade className="flex items-start gap-3">
            <span className="eyebrow text-accent">01</span>
            <span className="eyebrow text-ink/50">Il punto di vista</span>
          </div>
          <div>
            <p
              data-text
              className="display text-[clamp(1.9rem,4.6vw,4.4rem)] !leading-[1.08] tracking-[-0.04em] text-ink"
            >
              {words.map((t, i) => (
                <span
                  key={`${t.w}-${i}`}
                  data-w
                  className={`mr-[0.24em] inline-block ${t.accent ? 'accent-serif text-accent' : ''}`}
                >
                  {t.w}
                </span>
              ))}
            </p>
            <div data-fade className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-ink/10 pt-8">
              {[
                ['Business', 'Obiettivi, processi, numeri'],
                ['Informatica', 'Siti, software, automazione'],
                ['Risultato', 'Un sistema che gira e si misura'],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="eyebrow text-ink/45">{k}</p>
                  <p className="mt-1 text-[0.98rem] text-ink">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
