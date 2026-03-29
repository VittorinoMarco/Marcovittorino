import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'
import { useGSAP } from '@/hooks/useGSAP'

type AnimatedTextProps = {
  children: string
  className?: string
  as?: 'h1' | 'h2' | 'p' | 'span'
  delay?: number
  disabled?: boolean
}

export function AnimatedText({
  children,
  className = '',
  as: Tag = 'span',
  delay = 0,
  disabled = false,
}: AnimatedTextProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  const words = children.trim().split(/\s+/).filter(Boolean)

  useGSAP(() => {
    if (disabled || !rootRef.current) return
    const wordEls = rootRef.current.querySelectorAll('.word-inner')
    gsap.fromTo(
      wordEls,
      { yPercent: 120, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.06,
        delay,
      }
    )
  }, [children, delay, disabled])

  return (
    <div ref={rootRef} className={`overflow-hidden ${className}`}>
      <Tag className="flex flex-wrap gap-x-[0.25em] gap-y-1">
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="word inline-block overflow-hidden">
            <span className="word-inner inline-block will-change-transform">{word}</span>
          </span>
        ))}
      </Tag>
    </div>
  )
}

export function AnimatedLine({ children }: { children: ReactNode }) {
  return <span className="block overflow-hidden">{children}</span>
}
