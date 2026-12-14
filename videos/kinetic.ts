import gsap from 'gsap'
import type { Atlas } from '../src/components/hero/portraitMorph'
import { el } from './common'

/**
 * Attrezzi per i video "a tempo": tutto è agganciato a un battito fisso (120 al minuto),
 * lo stesso che l'audio usa per cassa e charleston.
 */
export const BPM = 120
export const BEAT = 60 / BPM
export const bt = (n: number) => n * BEAT

/** Vale 1 sul battito e scende a 0: serve a far "respirare" gli elementi a tempo. */
export function pulse(t: number, decay = 0.13) {
  if (t < 0) return 0
  return Math.exp(-(t % BEAT) / decay)
}

export type Glitch = { node: HTMLElement; t0: number; em?: number }

/** Dopo un colpo, per pochi fotogrammi il testo si sdoppia in arancio e azzurro. */
export function applyGlitch(list: Glitch[], t: number, dur = 0.16) {
  for (const g of list) {
    const age = t - g.t0
    if (age >= 0 && age < dur) {
      const e = (g.em ?? 0.035) * (1 - age / dur)
      g.node.style.textShadow = `${-e}em 0 #FF5A2C, ${e}em 0 #6F86FF`
    } else if (g.node.style.textShadow) g.node.style.textShadow = ''
  }
}

type SlamOpts = { from?: number; dx?: number; dy?: number; rot?: number; rotTo?: number; d?: number; ease?: string }

/** Entrata "a colpo": parte ingrandito e storto, si assesta in un lampo. */
export function slamIn(tl: gsap.core.Timeline, node: gsap.TweenTarget, t: number, o: SlamOpts = {}) {
  tl.fromTo(
    node,
    { autoAlpha: 0, scale: o.from ?? 1.32, x: o.dx ?? 0, y: o.dy ?? 0, rotation: o.rot ?? 0 },
    { autoAlpha: 1, scale: 1, x: 0, y: 0, rotation: o.rotTo ?? 0, duration: o.d ?? 0.2, ease: o.ease ?? 'expo.out' },
    t
  )
}

/** Uscita secca, senza dissolvenza. */
export const cutAt = (tl: gsap.core.Timeline, node: gsap.TweenTarget, t: number) => tl.set(node, { autoAlpha: 0 }, t)

/** Lampo di colore a tutto schermo. */
export function flashAt(tl: gsap.core.Timeline, node: gsap.TweenTarget, t: number, a = 0.35, d = 0.28) {
  gsap.set(node, { autoAlpha: 0 })
  tl.fromTo(node, { autoAlpha: a }, { autoAlpha: 0, duration: d, ease: 'power2.out', immediateRender: false }, t)
}

export type Ticker = { node: HTMLElement; render: (t: number) => void }

/** Striscia di testo che scorre senza fine, a velocità costante. */
export function makeTicker(parent: HTMLElement, text: string, left: number, top: number, width: number, fontPx: number, speed: number, color: string): Ticker {
  const row = el('div', 'mono', parent)
  row.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${width}px;overflow:hidden;white-space:nowrap;font-size:${fontPx}px;letter-spacing:.22em;text-transform:uppercase;color:${color};`
  const inner = el('div', '', row)
  inner.style.cssText = 'display:inline-block;will-change:transform;'
  const seg = `${text} &nbsp;·&nbsp; `
  inner.innerHTML = seg.repeat(8)
  // larghezza di una ripetizione, per ripartire senza salti
  const probe = el('span', '', inner)
  probe.innerHTML = seg
  probe.style.cssText = 'position:absolute;visibility:hidden;'
  const one = probe.getBoundingClientRect().width || 1
  probe.remove()
  return { node: row, render: (t) => (inner.style.transform = `translateX(${(-(t * speed) % one).toFixed(2)}px)`) }
}

/** I glifi del ritratto sono scuri: sul fondo scuro li ridisegno chiari. */
export function recolorAtlas(atlas: Atlas, colors: string[]) {
  const g = atlas.canvas.getContext('2d')
  if (!g) return
  colors.forEach((col, i) => {
    // 'source-in' agisce su tutta l'area di ritaglio: lo limito alla riga di questo colore
    g.save()
    g.beginPath()
    g.rect(0, i * atlas.px, atlas.canvas.width, atlas.px)
    g.clip()
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = col
    g.fillRect(0, i * atlas.px, atlas.canvas.width, atlas.px)
    g.restore()
  })
}
