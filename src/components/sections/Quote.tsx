import gsap from 'gsap'
import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const quote =
  'La tecnologia è lo strumento. La strategia è il motore. La crescita è il risultato.'

export function Quote() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const root = rootRef.current
    if (!root) return
    const words = root.querySelectorAll('.q-word')
    gsap.fromTo(
      words,
      { opacity: 0.15, y: 12 },
      {
        opacity: 1,
        y: 0,
        ease: 'none',
        stagger: 0.04,
        scrollTrigger: {
          trigger: root,
          start: 'top 70%',
          end: 'bottom 40%',
          scrub: true,
        },
      }
    )
  }, [])

  const wordList = quote.split(' ')

  return (
    <section className="relative overflow-hidden border-y border-border bg-bg py-24 md:py-36">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(192,57,43,0.12),transparent_60%)]" />
      <div ref={rootRef} className="relative z-10 mx-auto max-w-5xl px-6 text-center md:px-10">
        <p className="font-serif text-2xl italic leading-snug text-text md:text-4xl md:leading-tight">
          {wordList.map((w, i) => (
            <span key={`${w}-${i}`} className="q-word mr-[0.25em] inline-block">
              {w}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
