import { useEffect, useState } from 'react'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

export function ScrollProgress() {
  const { lenis, reducedMotion } = useSmoothScroll()
  const [p, setP] = useState(0)

  useEffect(() => {
    const update = () => {
      if (lenis) {
        setP(Math.min(1, Math.max(0, lenis.progress)))
        return
      }
      const doc = document.documentElement
      const scrollTop = window.scrollY || doc.scrollTop
      const height = (doc.scrollHeight || document.body.scrollHeight) - window.innerHeight
      setP(height > 0 ? Math.min(1, scrollTop / height) : 0)
    }

    update()

    if (lenis) {
      lenis.on('scroll', update)
      return () => {
        lenis.off('scroll', update)
      }
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [lenis, reducedMotion])

  return (
    <div
      className="pointer-events-none fixed left-0 top-0 z-[200] h-[2px] w-full bg-border"
      aria-hidden
    >
      <div
        className="h-full bg-accent will-change-[width]"
        style={{ width: `${p * 100}%` }}
      />
    </div>
  )
}
