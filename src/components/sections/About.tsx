import gsap from 'gsap'
import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

function Counter({
  value,
  suffix,
  label,
  active,
}: {
  value: number
  suffix: string
  label: string
  active: boolean
}) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!active) return
    const obj = { val: 0 }
    const t = gsap.to(obj, {
      val: value,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => setDisplay(Math.round(obj.val)),
    })
    return () => {
      t.kill()
    }
  }, [active, value])

  return (
    <div className="text-center md:text-left">
      <p className="font-serif text-4xl text-text md:text-5xl">
        {display}
        {suffix}
      </p>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </div>
  )
}

export function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, { once: true, margin: '-12%' })

  useGSAP(() => {
    const el = sectionRef.current
    if (!el) return
    gsap.utils.toArray<HTMLElement>(el.querySelectorAll('.reveal-up')).forEach((block) => {
      ScrollTrigger.create({
        trigger: block,
        start: 'top 85%',
        onEnter: () => {
          gsap.fromTo(
            block,
            { y: 56, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }
          )
        },
        once: true,
      })
    })
  }, [])

  return (
    <section ref={sectionRef} id="chi-sono" className="relative scroll-mt-28 py-24 md:py-32">
      <div className="pointer-events-none absolute left-0 top-1/2 hidden -translate-y-1/2 lg:block">
        <span className="pl-4 text-[0.75rem] uppercase tracking-[0.25em] text-muted [writing-mode:vertical-rl]">
          01
        </span>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 md:grid-cols-2 md:gap-16 md:px-10">
        <div className="reveal-up space-y-6 opacity-0">
          <SectionLabel index="01 / Chi sono" />
          <h2 className="font-serif text-section leading-tight text-text">Chi sono</h2>
          <div className="aspect-[4/5] w-full max-w-md overflow-hidden rounded-lg bg-gradient-to-br from-border to-surface">
            <div className="flex h-full w-full items-center justify-center text-muted">Foto</div>
          </div>
        </div>

        <div className="reveal-up flex flex-col justify-center space-y-8 opacity-0">
          <p className="text-lg text-muted leading-relaxed">
            Sono <strong className="font-semibold text-text">Marco Vittorino</strong>, consulente
            specializzato nella <strong className="font-semibold text-text">crescita del business</strong>{' '}
            attraverso la tecnologia, il marketing e strategie su misura. Aiuto aziende, startup e
            professionisti a costruire sistemi digitali che scalano: dai siti web ad alte performance, a
            piattaforme software gestionali, fino a campagne marketing che generano risultati concreti.
          </p>
          <MagneticButton
            to="/contatti"
            className="w-fit rounded-full border border-accent bg-transparent px-6 py-3 text-sm font-semibold uppercase tracking-wider text-text hover:bg-accent hover:text-text"
          >
            About me
          </MagneticButton>

          <div className="grid grid-cols-1 gap-8 border-t border-border pt-10 sm:grid-cols-3">
            <Counter value={30} suffix="+" label="Clienti seguiti" active={inView} />
            <Counter value={3} suffix="" label="Prodotti SaaS lanciati" active={inView} />
            <Counter value={5} suffix="+" label="Anni di esperienza" active={inView} />
          </div>
        </div>
      </div>
    </section>
  )
}
