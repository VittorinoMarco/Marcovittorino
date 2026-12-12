import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span'

type RevealWordsProps = {
  /** Testo; le parole tra *asterischi* diventano corsivo serif d'accento. */
  text: string
  className?: string
  as?: Tag
  /** Se false parte subito (hero), altrimenti all'ingresso in viewport. */
  onScroll?: boolean
  /** Per l'hero: aspetta questo flag prima di partire. */
  enabled?: boolean
  delay?: number
  stagger?: number
  accentClass?: string
}

type Token = { word: string; accent: boolean }

function tokenize(text: string): Token[] {
  const out: Token[] = []
  text.split(/(\*[^*]+\*)/).forEach((seg) => {
    if (!seg) return
    const accent = seg.startsWith('*') && seg.endsWith('*')
    const clean = accent ? seg.slice(1, -1) : seg
    clean
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => out.push({ word, accent }))
  })
  return out
}

/** Titolo a parole con maschera: ogni parola sale da sotto la sua riga. */
export function RevealWords({
  text,
  className = '',
  as = 'h2',
  onScroll = true,
  enabled = true,
  delay = 0,
  stagger = 0.045,
  accentClass = 'accent-serif text-accent',
}: RevealWordsProps) {
  const ref = useRef<HTMLElement>(null)
  const tokens = tokenize(text)

  useGSAP(() => {
    const el = ref.current
    if (!el) return
    const inner = el.querySelectorAll<HTMLElement>('.rw-inner')
    if (!enabled) {
      gsap.set(inner, { yPercent: 115 })
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(inner, { yPercent: 0 })
      return
    }
    gsap.fromTo(
      inner,
      { yPercent: 115, rotate: 4 },
      {
        yPercent: 0,
        rotate: 0,
        duration: 1,
        ease: 'expo.out',
        stagger,
        delay,
        scrollTrigger: onScroll ? { trigger: el, start: 'top 88%', once: true } : undefined,
      }
    )
  }, [text, enabled, onScroll, delay, stagger])

  const Tag = as as 'div'
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`flex flex-wrap gap-x-[0.26em] ${className}`}>
      <span className="sr-only">{tokens.map((t) => t.word).join(' ')}</span>
      {tokens.map((t, i) => (
        <span key={`${t.word}-${i}`} className="reveal-mask" aria-hidden="true">
          <span className={`rw-inner inline-block will-change-transform ${t.accent ? accentClass : ''}`}>
            {t.word}
          </span>
        </span>
      ))}
    </Tag>
  )
}

/** Blocco che entra con fade+slide quando compare in viewport. */
export function FadeUp({
  children,
  className = '',
  delay = 0,
  y = 40,
}: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(
      el,
      { y, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        delay,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    )
  }, [])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
