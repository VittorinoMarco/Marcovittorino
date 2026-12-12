import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { CopyEmail } from '@/components/ui/CopyEmail'
import { RevealWords, FadeUp } from '@/components/ui/Reveal'
import { ShaderBackground } from '@/components/ui/ShaderBackground'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

export function ContactCTA() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(
      root.querySelector('[data-big]'),
      { xPercent: 8 },
      { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } }
    )
  }, [])

  return (
    <section ref={ref} id="contatto" className="relative overflow-hidden bg-ink py-28 text-bg md:py-44">
      <ShaderBackground />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-transparent to-ink/30" aria-hidden />
      <div className="absolute inset-0 grain grain-light" aria-hidden />

      <div className="pointer-events-none absolute inset-x-0 bottom-[-0.12em] select-none whitespace-nowrap" aria-hidden>
        <div
          data-big
          className="display text-[clamp(9rem,26vw,26rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgba(242,240,235,0.22)]"
        >
          Parliamone — Parliamone —
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1500px] px-6 md:px-10">
        <div className="flex items-center gap-3">
          <span className="eyebrow text-accent-light">07</span>
          <span className="eyebrow text-bg/55">Contatto</span>
        </div>

        <div className="mt-8 grid items-end gap-12 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <RevealWords
              text="Hai un’idea o un problema da *risolvere?*"
              className="display max-w-5xl text-[clamp(2.6rem,7vw,7rem)]"
              accentClass="accent-serif text-accent-light"
            />
            <FadeUp className="mt-8 max-w-xl">
              <p className="text-[1.12rem] leading-relaxed text-bg/75">
                Raccontamelo in due righe: partiamo dal tuo business, poi vediamo se e quale tecnologia serve. Ti rispondo
                io, di persona.
              </p>
            </FadeUp>
            <FadeUp className="mt-8">
              <CopyEmail className="inline-flex items-center gap-4 rounded-full bg-bg py-2 pl-6 pr-2 text-[0.98rem] text-ink transition-transform hover:-translate-y-0.5" />
            </FadeUp>
          </div>

          <FadeUp className="flex justify-start lg:justify-end">
            <MagneticButton
              to="/contatti"
              strength={0.5}
              data-cursor="Scrivimi"
              className="group relative h-44 w-44 flex-col gap-2 rounded-full bg-accent text-bg transition-colors hover:bg-signal md:h-56 md:w-56"
            >
              <span className="display text-2xl md:text-3xl">Scrivimi</span>
              <ArrowUpRight className="h-7 w-7 transition-transform duration-300 group-hover:rotate-45" />
            </MagneticButton>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
