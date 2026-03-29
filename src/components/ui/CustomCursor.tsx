import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef(false)
  const [, setTick] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    if (!mq.matches) return

    const dot = dotRef.current
    if (!dot) return

    const move = (e: MouseEvent) => {
      gsap.to(dot, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.15,
        ease: 'power2.out',
      })
    }

    const setActive = (v: boolean) => {
      if (activeRef.current === v) return
      activeRef.current = v
      gsap.to(dot.querySelector('.cursor-core'), {
        scale: v ? 2.2 : 1,
        duration: 0.35,
        ease: 'power2.out',
      })
      setTick((t) => t + 1)
    }

    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest('[data-cursor-hover], a[href], button, [role="button"]')) {
        setActive(true)
      }
    }

    const out = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null
      if (!related?.closest('[data-cursor-hover], a[href], button, [role="button"]')) {
        setActive(false)
      }
    }

    window.addEventListener('mousemove', move)
    document.body.addEventListener('mouseover', over)
    document.body.addEventListener('mouseout', out)

    return () => {
      window.removeEventListener('mousemove', move)
      document.body.removeEventListener('mouseover', over)
      document.body.removeEventListener('mouseout', out)
    }
  }, [])

  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
    return null
  }

  return (
    <div
      ref={dotRef}
      className="pointer-events-none fixed left-0 top-0 z-[300] hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 mix-blend-difference md:block"
      aria-hidden
    >
      <div className="cursor-core h-full w-full origin-center rounded-full bg-text will-change-transform" />
    </div>
  )
}
