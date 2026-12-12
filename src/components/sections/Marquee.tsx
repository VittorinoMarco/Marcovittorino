import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef } from 'react'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const ROW_A = ['Strategia', 'Siti web', 'ERP & gestionali', 'SaaS', 'Marketing', 'SEO', 'Automazione', 'AI']
const ROW_B = ['Business', '×', 'Tecnologia', '×', 'Crescita', '×', 'Metodo', '×', 'Risultati', '×']

function Row({ items, outline }: { items: string[]; outline?: boolean }) {
  const list = [...items, ...items]
  return (
    <div className="flex w-max shrink-0 items-center whitespace-nowrap will-change-transform" data-track>
      {list.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className={`display mx-5 text-[clamp(3rem,9vw,8.5rem)] md:mx-8 ${
            outline
              ? 'text-transparent [-webkit-text-stroke:1.5px_rgba(242,240,235,0.55)]'
              : w === '×'
                ? 'accent-serif text-accent-light'
                : 'text-bg'
          }`}
        >
          {w}
        </span>
      ))}
    </div>
  )
}

export function Marquee() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tracks = root.querySelectorAll<HTMLElement>('[data-track]')
    const tweens = Array.from(tracks).map((el, i) =>
      gsap.fromTo(
        el,
        { xPercent: i === 0 ? 0 : -50 },
        { xPercent: i === 0 ? -50 : 0, duration: 38 + i * 8, ease: 'none', repeat: -1 }
      )
    )
    ScrollTrigger.create({
      trigger: root,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const boost = 1 + Math.min(5, Math.abs(self.getVelocity()) / 350)
        tweens.forEach((tw) => gsap.to(tw, { timeScale: boost, duration: 0.25, overwrite: true }))
        gsap.to(tweens, { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: false })
      },
    })
    return () => tweens.forEach((t) => t.kill())
  }, [])

  return (
    <section ref={ref} className="relative overflow-hidden bg-ink py-8 md:py-12" aria-label="Aree di lavoro">
      <Row items={ROW_A} />
      <div className="mt-2 md:mt-4">
        <Row items={ROW_B} outline />
      </div>
    </section>
  )
}
