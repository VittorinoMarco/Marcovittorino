import gsap from 'gsap'
import { useEffect, useRef } from 'react'

const HOVER_SEL = '[data-cursor-hover], a[href], button, [role="button"], input, textarea, select, label'

/**
 * Cursore: punto + anello che si espande sui link; con data-cursor="etichetta"
 * mostra un testo dentro il cursore (es. "Apri", "Scorri").
 */
export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const ring = ringRef.current
    const label = labelRef.current
    if (!ring || !label) return

    gsap.set(ring, { xPercent: -50, yPercent: -50, opacity: 0 })
    const qx = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' })
    const qy = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' })
    let shown = false

    const move = (e: PointerEvent) => {
      if (!shown) {
        shown = true
        gsap.set(ring, { x: e.clientX, y: e.clientY })
        gsap.to(ring, { opacity: 1, duration: 0.3 })
      }
      qx(e.clientX)
      qy(e.clientY)
    }

    const setState = (el: Element | null) => {
      const target = el?.closest<HTMLElement>('[data-cursor]')
      const text = target?.dataset.cursor
      const hover = el?.closest(HOVER_SEL)
      if (text) {
        label.textContent = text
        gsap.to(ring, { width: 84, height: 84, duration: 0.4, ease: 'expo.out' })
        gsap.to(label, { opacity: 1, duration: 0.2 })
      } else if (hover) {
        label.textContent = ''
        gsap.to(ring, { width: 46, height: 46, duration: 0.4, ease: 'expo.out' })
        gsap.to(label, { opacity: 0, duration: 0.1 })
      } else {
        label.textContent = ''
        gsap.to(ring, { width: 14, height: 14, duration: 0.4, ease: 'expo.out' })
        gsap.to(label, { opacity: 0, duration: 0.1 })
      }
    }
    const over = (e: PointerEvent) => setState(e.target as Element)
    const leave = () => gsap.to(ring, { opacity: 0, duration: 0.2 })
    const enter = () => {
      if (shown) gsap.to(ring, { opacity: 1, duration: 0.2 })
    }
    const down = () => gsap.to(ring, { scale: 0.82, duration: 0.15 })
    const up = () => gsap.to(ring, { scale: 1, duration: 0.4, ease: 'elastic.out(1,0.5)' })

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    document.documentElement.addEventListener('pointerenter', enter)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.removeEventListener('pointerenter', enter)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  return (
    <div
      ref={ringRef}
      className="pointer-events-none fixed left-0 top-0 z-[300] hidden h-[14px] w-[14px] items-center justify-center rounded-full bg-white mix-blend-difference md:flex"
      aria-hidden
    >
      <span ref={labelRef} className="font-mono text-[0.62rem] font-medium uppercase tracking-wider text-black opacity-0" />
    </div>
  )
}
