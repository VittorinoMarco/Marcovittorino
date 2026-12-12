import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'

type LoaderProps = {
  onDone: () => void
}

const WORDS = ['Strategia', 'Codice', 'Design', 'Crescita']

export function Loader({ onDone }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const markRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      onDone()
      return
    }
    const root = rootRef.current
    const num = numRef.current
    const bar = barRef.current
    const word = wordRef.current
    const mark = markRef.current
    if (!root || !num || !bar || !word || !mark) return

    const counter = { v: 0 }
    const tl = gsap.timeline()
    tl.fromTo(mark, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0)
      .to(
        counter,
        {
          v: 100,
          duration: 1.7,
          ease: 'power2.inOut',
          onUpdate: () => {
            num.textContent = String(Math.round(counter.v)).padStart(3, '0')
            const idx = Math.min(WORDS.length - 1, Math.floor((counter.v / 100) * WORDS.length))
            if (word.textContent !== WORDS[idx]) word.textContent = WORDS[idx]
          },
        },
        0.1
      )
      .to(bar, { scaleX: 1, duration: 1.7, ease: 'power2.inOut' }, 0.1)
      .to([mark, num.parentElement], { opacity: 0, y: -18, duration: 0.4, ease: 'power2.in' }, '+=0.12')
      .call(onDone, [], '>-0.05')
      .to(root, { yPercent: -100, duration: 0.95, ease: 'expo.inOut' }, '<')

    return () => {
      tl.kill()
    }
  }, [onDone])

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[500] flex flex-col justify-between bg-ink px-6 py-8 text-bg md:px-10 md:py-10"
      aria-busy="true"
      aria-label="Caricamento"
      role="status"
    >
      <div ref={markRef} className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-bg/60">Marco Vittorino</span>
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-bg/60">Business × Tecnologia</span>
      </div>

      <div className="flex items-end justify-between">
        <span ref={wordRef} className="accent-serif text-4xl text-bg md:text-6xl">
          Strategia
        </span>
        <div className="text-right">
          <span
            ref={numRef}
            className="block font-mono text-[clamp(4rem,14vw,11rem)] font-medium leading-none tracking-tighter text-bg"
          >
            000
          </span>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-bg/10">
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent-light" />
      </div>
    </div>
  )
}
