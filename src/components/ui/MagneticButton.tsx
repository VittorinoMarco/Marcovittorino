import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

type MagneticButtonProps = {
  children: ReactNode
  className?: string
  strength?: number
  href?: string
  to?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: (e: React.MouseEvent) => void
  'data-cursor'?: string
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.35,
  href,
  to,
  target,
  rel,
  type = 'button',
  disabled,
  onClick,
  'data-cursor': cursorLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null)

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    gsap.to(el, {
      x: x * strength,
      y: y * strength,
      duration: 0.35,
      ease: 'power2.out',
    })
  }

  const onLeave = () => {
    const el = ref.current
    if (!el) return
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.55,
      ease: 'elastic.out(1, 0.35)',
    })
  }

  const base =
    'inline-flex items-center justify-center cursor-pointer transition-colors'

  const handlers = {
    onMouseMove: onMove,
    onMouseLeave: onLeave,
    onClick,
    'data-cursor-hover': true as const,
    ...(cursorLabel ? { 'data-cursor': cursorLabel } : {}),
  }

  if (to) {
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        to={to}
        className={`${base} ${className}`}
        {...handlers}
      >
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        className={`${base} ${className}`}
        {...handlers}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      className={`${base} ${className}`}
      {...handlers}
    >
      {children}
    </button>
  )
}
