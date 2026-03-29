import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'

type LoaderProps = {
  onDone: () => void
}

export function Loader({ onDone }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }

    const root = rootRef.current
    const logo = logoRef.current
    if (!root || !logo) return

    const tl = gsap.timeline({
      onComplete: onDone,
    })

    tl.fromTo(
      logo,
      { scale: 0.85, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.45, ease: 'power2.out' }
    )
      .to(logo, { opacity: 0, y: -24, duration: 0.4, ease: 'power2.in' }, '+=0.2')
      .to(root, { yPercent: -100, duration: 0.7, ease: 'power3.inOut' }, '-=0.15')

    return () => {
      tl.kill()
    }
  }, [onDone])

  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return null
  }

  return (
    <div
      ref={rootRef}
      className="loader fixed inset-0 z-[500] flex items-center justify-center bg-bg"
      aria-busy="true"
      aria-label="Caricamento"
    >
      <div ref={logoRef} className="font-serif text-5xl font-normal tracking-tight text-text md:text-7xl">
        MV
      </div>
    </div>
  )
}
