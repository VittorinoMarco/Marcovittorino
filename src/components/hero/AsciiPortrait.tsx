import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import {
  BLUE,
  CELL_ASPECT,
  CLASSES,
  COBALT,
  COLS,
  FILLED,
  INK,
  LEVEL,
  N,
  ROWS,
  SIGNAL,
  glyphFor,
  type PortraitMode,
} from './portraitCells'
import { buildAtlas, clearFx, drawMorph, makeFx, morphFlicker, morphImpulse, stepFx, warmMorph, type Atlas } from './portraitMorph'

export type { PortraitMode }

function buildLayer(mode: PortraitMode, W: number, H: number, dpr: number): HTMLCanvasElement {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(W * dpr))
  cv.height = Math.max(1, Math.round(H * dpr))
  const ctx = cv.getContext('2d')
  if (!ctx) return cv
  ctx.scale(dpr, dpr)
  const cw = W / COLS
  const ch = H / ROWS
  ctx.font = `500 ${ch * 0.8}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let lvl = 1; lvl <= 9; lvl++) {
    for (let blue = 0; blue < 2; blue++) {
      const list = CLASSES[(lvl - 1) * 2 + blue]
      if (!list.length) continue
      ctx.fillStyle = blue ? COBALT : INK
      ctx.globalAlpha = 0.3 + 0.7 * Math.pow(lvl / 9, 0.85)
      for (const i of list) {
        const r = (i / COLS) | 0
        const c = i - r * COLS
        ctx.fillText(glyphFor(mode, i), (c + 0.5) * cw, (r + 0.55) * ch)
      }
    }
  }
  return cv
}

type Props = {
  mode: PortraitMode
  ready: boolean
  className?: string
  /** progresso della trasformazione allo scroll (0 = ritratto, 1 = grafico), scritto da fuori */
  progress?: { current: number }
}

export function AsciiPortrait({ mode, ready, className = '', progress }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // stato mutabile condiviso col loop di rendering (niente re-render React per frame)
  const S = useRef({
    W: 0,
    H: 0,
    dpr: 1,
    layers: {} as Partial<Record<PortraitMode, HTMLCanvasElement>>,
    mode: mode as PortraitMode,
    introP: 0,
    wave: { active: false, r: 0, ox: 0, oy: 0, from: 'code' as PortraitMode },
    waveTween: null as gsap.core.Tween | null,
    offX: new Float32Array(N),
    offY: new Float32Array(N),
    vx: new Float32Array(N),
    vy: new Float32Array(N),
    active: new Set<number>(),
    fx: makeFx(FILLED.length),
    fxLive: false,
    px: -9999,
    py: -9999,
    lastPx: 0.52,
    lastPy: 0.3,
    visible: true,
    reduced: false,
    ready: false,
    pSm: 0,
    tLast: 0,
    atlas: null as Atlas | null,
    progress: undefined as { current: number } | undefined,
  })
  useEffect(() => {
    S.current.progress = progress
  }, [progress])

  // cambio modalità → onda
  useEffect(() => {
    const s = S.current
    if (s.mode === mode) return
    const from = s.mode
    s.mode = mode
    if (s.waveTween) {
      s.waveTween.kill()
      s.waveTween = null
      s.wave.active = false
    }
    if (s.reduced || !s.ready) return
    const ox = s.lastPx * s.W
    const oy = s.lastPy * s.H
    s.wave = { active: true, r: 0, ox, oy, from }
    const maxR = Math.hypot(Math.max(ox, s.W - ox), Math.max(oy, s.H - oy)) + 20
    const o = { r: 0 }
    s.waveTween = gsap.to(o, {
      r: maxR,
      duration: 1.15,
      ease: 'power2.inOut',
      onUpdate: () => {
        s.wave.r = o.r
      },
      onComplete: () => {
        s.wave.active = false
        s.waveTween = null
      },
    })
  }, [mode])

  // intro (scansione dall'alto)
  useEffect(() => {
    const s = S.current
    s.ready = ready
    if (!ready) return
    if (s.reduced) {
      s.introP = 1
      return
    }
    warmMorph()
    const tween = gsap.to(s, {
      introP: 1,
      duration: 2.2,
      ease: 'power2.inOut',
      delay: 0.15,
    })
    return () => {
      tween.kill()
    }
  }, [ready])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const s = S.current
    s.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (s.reduced) s.introP = 1

    let raf = 0
    let flickerAt = 0
    let lastMoveT = 0

    const build = () => {
      const w = wrap.offsetWidth // larghezza di layout: non cambia se la scena viene ingrandita da una transform
      if (w < 10) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      s.W = w
      s.H = w * ((ROWS * CELL_ASPECT) / COLS)
      s.dpr = dpr
      canvas.width = Math.round(s.W * dpr)
      canvas.height = Math.round(s.H * dpr)
      canvas.style.width = `${s.W}px`
      canvas.style.height = `${s.H}px`
      s.layers = {
        code: buildLayer('code', s.W, s.H, dpr),
        business: buildLayer('business', s.W, s.H, dpr),
      }
      s.atlas = null // si ricostruisce al primo uso, alla nuova dimensione
    }

    let buildTimer = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(buildTimer)
      buildTimer = window.setTimeout(build, 120)
    })
    ro.observe(wrap)
    build()
    void document.fonts.ready.then(build)

    const io = new IntersectionObserver(
      (entries) => {
        s.visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0 }
    )
    io.observe(wrap)

    const impulse = (x: number, y: number, radius: number, strength: number, kick: number) => {
      const cw = s.W / COLS
      const ch = s.H / ROWS
      const c0 = Math.max(0, Math.floor((x - radius) / cw))
      const c1 = Math.min(COLS - 1, Math.ceil((x + radius) / cw))
      const r0 = Math.max(0, Math.floor((y - radius) / ch))
      const r1 = Math.min(ROWS - 1, Math.ceil((y + radius) / ch))
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const i = r * COLS + c
          if (!LEVEL[i]) continue
          const dx = (c + 0.5) * cw - x
          const dy = (r + 0.5) * ch - y
          const d = Math.hypot(dx, dy)
          if (d > radius || d < 0.001) continue
          const f = Math.pow(1 - d / radius, 2)
          const k = f * (strength + kick)
          s.vx[i] += (dx / d) * k
          s.vy[i] += (dy / d) * k
          s.active.add(i)
        }
      }
    }

    // le coordinate sono in pixel di layout del riquadro: la scena può essere ingrandita da una transform
    const local = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      const k = rect.width > 0 ? s.W / rect.width : 1
      return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k }
    }
    const onMove = (e: PointerEvent) => {
      const { x, y } = local(e)
      const now = performance.now()
      const dt = Math.max(8, now - lastMoveT)
      lastMoveT = now
      const speed = Math.min(60, Math.hypot(x - s.px, y - s.py) / (dt / 16))
      s.px = x
      s.py = y
      s.lastPx = Math.min(1, Math.max(0, x / s.W))
      s.lastPy = Math.min(1, Math.max(0, y / s.H))
      if (!s.reduced && s.introP > 0.98) {
        const cw = s.W / COLS
        if (s.pSm < 0.001) impulse(x, y, Math.max(46, s.W * 0.085), cw * 0.35, speed * 0.05)
        else morphImpulse(s.fx, x, y, Math.max(46, s.W * 0.085), cw * 0.35, speed * 0.05)
      }
    }
    const onLeave = () => {
      s.px = -9999
      s.py = -9999
    }
    const onDown = (e: PointerEvent) => {
      if (s.reduced || s.introP < 0.98) return
      const { x, y } = local(e)
      if (s.pSm < 0.001) impulse(x, y, s.W * 0.28, (s.W / COLS) * 2.2, 2.4)
      else morphImpulse(s.fx, x, y, s.W * 0.28, (s.W / COLS) * 2.2, 2.4)
    }
    wrap.addEventListener('pointermove', onMove)
    wrap.addEventListener('pointerleave', onLeave)
    wrap.addEventListener('pointerdown', onDown)

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      if (!s.visible || !s.W) return
      const cw = s.W / COLS
      const ch = s.H / ROWS

      // progresso dello scroll, smorzato: il movimento resta fluido anche se la rotella scatta
      const dt = s.tLast ? Math.min(64, t - s.tLast) : 16
      s.tLast = t
      const target = s.reduced ? 0 : (s.progress?.current ?? 0)
      s.pSm += (target - s.pSm) * (1 - Math.exp(-dt / 95))
      if (Math.abs(target - s.pSm) < 0.0006) s.pSm = target

      // sfarfallio idle
      if (!s.reduced && s.introP > 0.98 && t > flickerAt && s.pSm >= 0.0005) {
        flickerAt = t + 120
        morphFlicker(s.fx, 7, cw * 0.9)
      } else if (!s.reduced && s.introP > 0.98 && t > flickerAt) {
        flickerAt = t + 120
        for (let k = 0; k < 7; k++) {
          const i = FILLED[(Math.random() * FILLED.length) | 0]
          s.vx[i] += (Math.random() - 0.5) * cw * 0.9
          s.vy[i] += (Math.random() - 0.5) * ch * 0.9
          s.active.add(i)
        }
      }

      // fisica molle
      s.active.forEach((i) => {
        s.vx[i] = (s.vx[i] - s.offX[i] * 0.07) * 0.87
        s.vy[i] = (s.vy[i] - s.offY[i] * 0.07) * 0.87
        s.offX[i] += s.vx[i]
        s.offY[i] += s.vy[i]
        if (
          Math.abs(s.offX[i]) < 0.04 &&
          Math.abs(s.offY[i]) < 0.04 &&
          Math.abs(s.vx[i]) < 0.04 &&
          Math.abs(s.vy[i]) < 0.04
        ) {
          s.offX[i] = 0
          s.offY[i] = 0
          s.vx[i] = 0
          s.vy[i] = 0
          s.active.delete(i)
        }
      })

      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
      ctx.clearRect(0, 0, s.W, s.H)
      if (s.introP <= 0) return

      // trasformazione: ogni carattere è una particella (il ritratto fermo usa il livello pre-disegnato)
      if (s.pSm > 0.0005 && s.introP > 0.98) {
        if (!s.atlas) s.atlas = buildAtlas(ch, s.dpr)
        s.fxLive = true
        stepFx(s.fx)
        drawMorph(ctx, s.W, s.H, s.pSm, s.atlas, s.fx)
        return
      }
      if (s.fxLive) {
        clearFx(s.fx)
        s.fxLive = false
      }

      ctx.save()
      if (s.introP < 1) {
        ctx.beginPath()
        ctx.rect(0, 0, s.W, s.H * s.introP)
        ctx.clip()
      }
      const cur = s.layers[s.mode]
      if (s.wave.active) {
        const from = s.layers[s.wave.from]
        if (from) ctx.drawImage(from, 0, 0, s.W, s.H)
        ctx.save()
        ctx.beginPath()
        ctx.arc(s.wave.ox, s.wave.oy, s.wave.r, 0, Math.PI * 2)
        ctx.clip()
        if (cur) ctx.drawImage(cur, 0, 0, s.W, s.H)
        ctx.restore()
      } else if (cur) {
        ctx.drawImage(cur, 0, 0, s.W, s.H)
      }
      ctx.restore()

      // anello dell'onda
      if (s.wave.active) {
        ctx.save()
        ctx.lineWidth = 1.5
        ctx.strokeStyle = COBALT
        ctx.globalAlpha = 0.55
        ctx.beginPath()
        ctx.arc(s.wave.ox, s.wave.oy, s.wave.r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 0.18
        ctx.lineWidth = 8
        ctx.stroke()
        ctx.restore()
      }

      // linea di scansione dell'intro
      if (s.introP < 1) {
        const y = s.H * s.introP
        const g = ctx.createLinearGradient(0, y - 46, 0, y + 2)
        g.addColorStop(0, 'rgba(35,65,245,0)')
        g.addColorStop(1, 'rgba(35,65,245,0.35)')
        ctx.fillStyle = g
        ctx.fillRect(0, y - 46, s.W, 48)
        ctx.fillStyle = COBALT
        ctx.fillRect(0, y, s.W, 1.5)
      }

      // celle spostate: cancella l'originale e ridisegna il glifo mosso
      if (s.active.size && s.introP > 0.98) {
        ctx.font = `500 ${ch * 0.8}px "JetBrains Mono", ui-monospace, monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        s.active.forEach((i) => {
          const r = (i / COLS) | 0
          const c = i - r * COLS
          ctx.clearRect(c * cw - 0.5, r * ch - 0.5, cw + 1, ch + 1)
        })
        s.active.forEach((i) => {
          const r = (i / COLS) | 0
          const c = i - r * COLS
          const moved = Math.hypot(s.offX[i], s.offY[i])
          const hot = Math.min(1, moved / (cw * 2.2))
          ctx.globalAlpha = 0.45 + 0.55 * Math.min(1, LEVEL[i] / 6 + hot)
          ctx.fillStyle = hot > 0.12 ? (BLUE[i] ? SIGNAL : COBALT) : BLUE[i] ? COBALT : INK
          ctx.fillText(
            glyphFor(s.mode, i),
            (c + 0.5) * cw + s.offX[i],
            (r + 0.55) * ch + s.offY[i]
          )
        })
        ctx.globalAlpha = 1
      }
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(buildTimer)
      ro.disconnect()
      io.disconnect()
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerleave', onLeave)
      wrap.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className={`relative w-full select-none ${className}`}
      style={{ aspectRatio: `${COLS} / ${ROWS * CELL_ASPECT}`, touchAction: 'pan-y' }}
      role="img"
      aria-label="Ritratto di Marco Vittorino disegnato con caratteri di codice e simboli di business"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
