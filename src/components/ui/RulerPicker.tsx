import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/** Larghezza in px di ogni tacca. */
const TICK = 14
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/** Testo con cifre che "girano" come un contachilometri. */
export function Rolling({ text, className = '' }: { text: string; className?: string }) {
  const chars = text.split('')
  return (
    <span className={`inline-flex tabular-nums ${className}`} aria-hidden>
      {chars.map((c, i) => {
        const key = chars.length - i
        if (c >= '0' && c <= '9') {
          return (
            <span key={key} className="inline-block overflow-hidden" style={{ height: '1.2em', lineHeight: '1.2em' }}>
              <span
                className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `translateY(${-Number(c) * 1.2}em)` }}
              >
                {DIGITS.map((n) => (
                  <span key={n} className="block" style={{ height: '1.2em' }}>
                    {n}
                  </span>
                ))}
              </span>
            </span>
          )
        }
        return (
          <span key={key} style={{ lineHeight: '1.2em' }} className="whitespace-pre">
            {c}
          </span>
        )
      })}
    </span>
  )
}

type Props = {
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step: number
  /** Ogni quante tacche compare una tacca grande con etichetta. */
  major?: number
  format: (v: number) => string
  tickLabel?: (v: number) => string
  label: string
}

/**
 * Righello che scorre sotto un ago fisso. Scroll nativo (inerzia e tocco gratis),
 * trascinamento 1:1 con inerzia per il mouse, aggancio alla tacca più vicina, tastiera.
 */
export function RulerPicker({ value, onChange, min, max, step, major = 5, format, tickLabel, label }: Props) {
  const count = Math.round((max - min) / step) + 1
  const clampIdx = useCallback((i: number) => Math.min(count - 1, Math.max(0, i)), [count])
  const idxOf = useCallback((v: number) => clampIdx(Math.round((v - min) / step)), [clampIdx, min, step])

  const scRef = useRef<HTMLDivElement>(null)
  const [half, setHalf] = useState(0)
  const st = useRef({ idx: idxOf(value), programmatic: false, dragging: false, raf: 0, snapT: 0, progT: 0, inited: false })

  useEffect(() => {
    const el = scRef.current
    if (!el) return
    const measure = () => setHalf(el.clientWidth / 2)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // posizione iniziale senza animazione
  useLayoutEffect(() => {
    const el = scRef.current
    if (!el || !half || st.current.inited) return
    st.current.inited = true
    el.scrollLeft = st.current.idx * TICK
  }, [half])

  const snap = useCallback(() => {
    const el = scRef.current
    if (!el) return
    const target = clampIdx(Math.round(el.scrollLeft / TICK)) * TICK
    if (Math.abs(el.scrollLeft - target) > 0.5) el.scrollTo({ left: target, behavior: 'smooth' })
  }, [clampIdx])

  // valore cambiato da fuori (preset): il righello scorre da solo
  useEffect(() => {
    const el = scRef.current
    const s = st.current
    if (!el || !half) return
    const idx = idxOf(value)
    if (idx === s.idx) return
    s.idx = idx
    s.programmatic = true
    el.scrollTo({ left: idx * TICK, behavior: 'smooth' })
    window.clearTimeout(s.progT)
    s.progT = window.setTimeout(() => {
      s.programmatic = false
    }, 900)
  }, [value, half, idxOf])

  useEffect(() => {
    const s = st.current
    return () => {
      cancelAnimationFrame(s.raf)
      window.clearTimeout(s.snapT)
      window.clearTimeout(s.progT)
    }
  }, [])

  const onScroll = () => {
    const el = scRef.current
    const s = st.current
    if (!el) return
    const idx = clampIdx(Math.round(el.scrollLeft / TICK))
    if (!s.programmatic && idx !== s.idx) {
      s.idx = idx
      onChange(min + idx * step)
    }
    if (!s.dragging && !s.programmatic) {
      window.clearTimeout(s.snapT)
      s.snapT = window.setTimeout(snap, 120)
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = scRef.current
    const s = st.current
    if (!el) return
    cancelAnimationFrame(s.raf)
    window.clearTimeout(s.snapT)
    s.dragging = true
    s.programmatic = false
    const startX = e.clientX
    const startL = el.scrollLeft
    let lastX = startX
    let lastT = performance.now()
    let vel = 0
    el.style.cursor = 'grabbing'

    const move = (ev: PointerEvent) => {
      const now = performance.now()
      el.scrollLeft = startL - (ev.clientX - startX)
      const dt = Math.max(1, now - lastT)
      vel = 0.7 * vel + 0.3 * (((lastX - ev.clientX) / dt) * 16)
      lastX = ev.clientX
      lastT = now
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.style.cursor = ''
      s.dragging = false
      if (performance.now() - lastT > 90) vel = 0
      const glide = () => {
        if (Math.abs(vel) < 0.5) {
          snap()
          return
        }
        el.scrollLeft += vel
        vel *= 0.94
        s.raf = requestAnimationFrame(glide)
      }
      glide()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = scRef.current
    if (!el) return
    const cur = clampIdx(Math.round(el.scrollLeft / TICK))
    let next = cur
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = cur + (e.shiftKey ? major * 2 : 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = cur - (e.shiftKey ? major * 2 : 1)
    else if (e.key === 'PageUp') next = cur + major * 4
    else if (e.key === 'PageDown') next = cur - major * 4
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = count - 1
    else return
    e.preventDefault()
    el.scrollTo({ left: clampIdx(next) * TICK, behavior: 'smooth' })
  }

  const pad = Math.max(0, half - TICK / 2)

  return (
    <div className="relative select-none pt-11">
      {/* bolla del valore + ago */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center">
        <div className="flex flex-col items-center">
          <span className="rounded-full bg-bg px-4 py-1.5 text-[1.05rem] font-semibold text-ink shadow-[0_10px_30px_-10px_rgba(86,112,255,0.8)]">
            <Rolling text={format(value)} />
          </span>
          <span className="h-[3.4rem] w-[2px] rounded-full bg-accent-light shadow-[0_0_12px_2px_rgba(86,112,255,0.7)]" aria-hidden />
        </div>
      </div>

      <div
        ref={scRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        data-lenis-prevent
        data-cursor="Trascina"
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        className="no-scrollbar cursor-grab overflow-x-auto overscroll-x-contain rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent-light/70"
        style={{
          maskImage: 'linear-gradient(to right, transparent, #000 22%, #000 78%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, #000 22%, #000 78%, transparent)',
        }}
      >
        <div className="flex h-[4.4rem] w-max items-start" style={{ paddingLeft: pad, paddingRight: pad }}>
          {Array.from({ length: count }, (_, i) => {
            const isMajor = i % major === 0
            const v = min + i * step
            return (
              <div key={i} className="relative shrink-0" style={{ width: TICK, height: '100%' }}>
                <i
                  className={`absolute left-1/2 top-[1.15rem] -translate-x-1/2 rounded-full ${isMajor ? 'bg-bg/60' : 'bg-bg/25'}`}
                  style={{ width: 2, height: isMajor ? 30 : 16 }}
                />
                {isMajor ? (
                  <span className="absolute left-1/2 top-[3.35rem] -translate-x-1/2 whitespace-nowrap font-mono text-[0.62rem] text-bg/45">
                    {(tickLabel ?? format)(v)}
                  </span>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
