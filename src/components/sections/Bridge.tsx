import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check } from 'lucide-react'
import { useRef } from 'react'
import { ShaderBackground } from '@/components/ui/ShaderBackground'
import { RevealWords } from '@/components/ui/Reveal'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const PAIRS = [
  {
    problem: 'Le richieste arrivano da dieci canali e si perdono per strada.',
    system: 'CRM e form collegati: un’unica coda, nessun lead dimenticato.',
  },
  {
    problem: 'Ordini e magazzino vivono su fogli Excel.',
    system: 'ERP su misura: stock, ordini e tracciabilità in un posto solo.',
  },
  {
    problem: 'Il sito è bello ma non porta clienti.',
    system: 'Sito veloce, SEO e conversione misurata, non a sensazione.',
  },
  {
    problem: 'Si pubblica a caso, senza un sistema.',
    system: 'Calendario, automazioni e AI al servizio dei contenuti.',
  },
  {
    problem: 'Si decide “a naso”, senza dati leggibili.',
    system: 'Dashboard e KPI: pochi numeri chiari, decisioni più rapide.',
  },
]

export function Bridge() {
  const ref = useRef<HTMLElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rows = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-row]'))
    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = root.querySelector<HTMLElement>('[data-stage]')
      if (!stage) return
      gsap.set(rows.flatMap((r) => [r.querySelector('[data-p]'), r.querySelector('[data-s]')]), {
        opacity: 0.18,
      })
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (self) => {
            const n = Math.min(PAIRS.length, Math.max(1, Math.ceil(self.progress * PAIRS.length - 0.001) || 1))
            if (counterRef.current) counterRef.current.textContent = `0${n}`
          },
        },
      })
      rows.forEach((row, i) => {
        const p = row.querySelector('[data-p]')
        const line = row.querySelector('[data-line]')
        const s = row.querySelector('[data-s]')
        const chk = row.querySelector('[data-check]')
        const at = i * 1
        tl.to(p, { opacity: 1, x: 0, duration: 0.3 }, at)
          .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'none' }, at + 0.25)
          .to(s, { opacity: 1, duration: 0.3 }, at + 0.55)
          .fromTo(chk, { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(2.4)' }, at + 0.7)
          .to(p, { opacity: 0.72, duration: 0.2 }, at + 0.95)
      })
      tl.to({}, { duration: 0.3 })
    })

    mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
      if (reduced) {
        gsap.set(rows.flatMap((r) => [r.querySelector('[data-p]'), r.querySelector('[data-s]')]), { opacity: 1 })
        gsap.set(root.querySelectorAll('[data-line]'), { scaleX: 1 })
        return
      }
      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: row, start: 'top 88%', once: true },
          }
        )
        gsap.set(row.querySelector('[data-line]'), { scaleX: 1 })
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} id="sistema" className="relative bg-ink text-bg">
      <div data-stage className="relative flex min-h-screen flex-col justify-center overflow-hidden py-24 lg:h-screen lg:pb-[clamp(1rem,3vh,2rem)] lg:pt-[clamp(4.75rem,9vh,6rem)]">
        <ShaderBackground />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/90 via-transparent to-ink/90" aria-hidden />
        <div className="absolute inset-0 grain grain-light" aria-hidden />

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-6 md:px-10">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:mb-[clamp(.75rem,3.2vh,3rem)] lg:flex-row lg:items-end">
            <div>
              <div className="mb-5 flex items-center gap-3 lg:mb-[clamp(.4rem,1.6vh,1.25rem)]">
                <span className="eyebrow text-accent-light">02</span>
                <span className="eyebrow text-bg/50">Dal problema al sistema</span>
              </div>
              <RevealWords
                text="Ogni problema di business ha un *sistema* che lo risolve."
                className="display max-w-4xl text-[clamp(1.7rem,min(4.2vw,7vh),4rem)]"
                accentClass="accent-serif text-accent-light"
              />
            </div>
            <div className="hidden items-center gap-3 font-mono text-sm text-bg/60 lg:flex">
              <span ref={counterRef} className="text-3xl text-bg">01</span>
              <span>/ 0{PAIRS.length}</span>
            </div>
          </div>

          <div className="space-y-3 lg:space-y-[clamp(.3rem,1.1vh,.875rem)]">
            {PAIRS.map((pair, i) => (
              <div
                key={pair.problem}
                data-row
                className="grid items-stretch gap-2 lg:grid-cols-[1fr_minmax(90px,14vw)_1fr] lg:items-center lg:gap-0"
              >
                <div
                  data-p
                  className="rounded-2xl border border-bg/15 bg-bg/[0.06] px-5 py-4 backdrop-blur-sm lg:-translate-x-6 lg:py-[clamp(.5rem,1.5vh,1rem)]"
                >
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-signal">Problema 0{i + 1}</p>
                  <p className="mt-1.5 text-[1.02rem] font-medium leading-snug text-bg md:text-[1.1rem] short:lg:mt-0.5 short:lg:text-[.92rem]">{pair.problem}</p>
                </div>

                <div className="relative hidden h-px items-center lg:flex" aria-hidden>
                  <div className="absolute inset-x-0 h-px bg-bg/10" />
                  <div
                    data-line
                    className="absolute inset-x-0 h-[2px] origin-left bg-gradient-to-r from-signal via-accent-light to-accent-light"
                  />
                  <span className="absolute left-0 h-2 w-2 -translate-y-1/2 rounded-full bg-signal" style={{ top: '50%' }} />
                  <span className="absolute right-0 h-2 w-2 -translate-y-1/2 rounded-full bg-accent-light" style={{ top: '50%' }} />
                </div>

                <div
                  data-s
                  className="relative rounded-2xl border border-accent-light/40 bg-accent/25 px-5 py-4 backdrop-blur-sm lg:py-[clamp(.5rem,1.5vh,1rem)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-accent-light">Sistema 0{i + 1}</p>
                      <p className="mt-1.5 text-[1.02rem] font-medium leading-snug text-bg md:text-[1.1rem] short:lg:mt-0.5 short:lg:text-[.92rem]">{pair.system}</p>
                    </div>
                    <span
                      data-check
                      className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-light text-ink"
                    >
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
