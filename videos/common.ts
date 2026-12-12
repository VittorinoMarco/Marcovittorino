import gsap from 'gsap'

/** Suoni che l'audio sintetizza: stessi istanti della timeline, quindi sempre in sincro. */
export type CueKind = 'tick' | 'whoosh' | 'pop' | 'chime' | 'swell' | 'count' | 'thud' | 'slam'
export type Cue = { t: number; kind: CueKind; d?: number; v?: number }

export type Scene = {
  duration: number
  cues: Cue[]
  /** Se c'è `bpm`, l'audio aggiunge cassa, charleston e basso a tempo. */
  meta?: { bpm?: number }
  /** Disegna il fotogramma al tempo t (secondi). Puro: può essere chiamato in qualsiasi ordine. */
  seek: (t: number) => void
}

export type Ctx = { W: number; H: number; u: number; portrait: boolean }

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', parent?: HTMLElement, html = ''): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (html) n.innerHTML = html
  if (parent) parent.appendChild(n)
  return n
}

export function place(n: HTMLElement, x: number, y: number, w?: number, h?: number) {
  n.style.left = `${x}px`
  n.style.top = `${y}px`
  if (w !== undefined) n.style.width = `${w}px`
  if (h !== undefined) n.style.height = `${h}px`
}

const ease = (name: string) => gsap.parseEase(name) as (p: number) => number

/** Interpola un valore tra punti chiave [tempo, valore], con una curva per ogni tratto. */
export function track(keys: Array<[number, number]>, easeName = 'power2.inOut') {
  const fn = ease(easeName)
  return (t: number) => {
    if (t <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i]
      if (t <= t1) {
        const [t0, v0] = keys[i - 1]
        if (t1 === t0) return v1
        return v0 + (v1 - v0) * fn((t - t0) / (t1 - t0))
      }
    }
    return keys[keys.length - 1][1]
  }
}

export const fadeIn = (tl: gsap.core.Timeline, n: gsap.TweenTarget, t: number, d = 0.55, y = 16, e = 'power3.out') =>
  tl.fromTo(n, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: d, ease: e }, t)

export const fadeOut = (tl: gsap.core.Timeline, n: gsap.TweenTarget, t: number, d = 0.35, y = -10) =>
  tl.to(n, { autoAlpha: 0, y, duration: d, ease: 'power2.in' }, t)

export type Seg = { s: string; cls?: string }

/** Testo che si scrive da solo, lettera per lettera, senza spostare l'impaginazione. */
export class Typer {
  node: HTMLElement
  t0: number
  dur: number
  tail: number
  private chars: HTMLElement[] = []
  private caret: HTMLElement
  private total = 0
  private last = -1

  constructor(node: HTMLElement, segs: Seg[], t0: number, dur: number, cues?: Cue[], tail = 0.9) {
    this.node = node
    this.t0 = t0
    this.dur = dur
    this.tail = tail
    this.caret = el('i', 'caret')
    this.caret.appendChild(el('b'))
    for (const seg of segs) {
      const holder = seg.cls ? el('span', seg.cls, node) : node
      const words = seg.s.split(' ')
      words.forEach((w, wi) => {
        if (w) {
          const ws = el('span', 'w', holder)
          for (const ch of w) {
            const c = el('span', 'ch', ws)
            c.textContent = ch
            this.chars.push(c)
          }
        }
        if (wi < words.length - 1) {
          holder.appendChild(document.createTextNode(' '))
          // lo spazio conta come un carattere "virtuale": serve solo alla cadenza
          this.chars.push(document.createElement('span'))
        }
      })
    }
    this.total = this.chars.length
    if (cues) {
      const per = dur / Math.max(1, this.total)
      this.chars.forEach((c, i) => {
        if (c.textContent && c.textContent.trim()) cues.push({ t: t0 + i * per, kind: 'tick', v: Math.random() })
      })
    }
    this.render(-1)
  }

  render(t: number) {
    const n = Math.round(clamp01((t - this.t0) / this.dur) * this.total)
    if (n !== this.last) {
      this.last = n
      for (let i = 0; i < this.total; i++) this.chars[i].style.opacity = i < n ? '1' : '0'
    }
    const typing = t >= this.t0 && t < this.t0 + this.dur
    const idle = t >= this.t0 + this.dur && t < this.t0 + this.dur + this.tail
    const blink = Math.floor((t - this.t0) * 2.4) % 2 === 0
    const on = typing || (idle && blink)
    if (on) {
      // il cursore sta davanti al primo carattere ancora nascosto
      const next = this.chars.slice(n).find((c) => c.parentElement)
      const prev = this.chars.slice(0, n).reverse().find((c) => c.parentElement)
      if (next && next.parentElement) next.parentElement.insertBefore(this.caret, next)
      else if (prev && prev.parentElement) prev.parentElement.appendChild(this.caret)
      else this.node.appendChild(this.caret)
      this.caret.style.opacity = '1'
    } else {
      this.caret.style.opacity = '0'
    }
  }
}

/** Numero che sale da `from` a `to`. */
export class Counter {
  node: HTMLElement
  from: number
  to: number
  t0: number
  dur: number
  fmt: (v: number) => string
  private fn = ease('power3.out')
  constructor(node: HTMLElement, from: number, to: number, t0: number, dur: number, fmt: (v: number) => string) {
    this.node = node
    this.from = from
    this.to = to
    this.t0 = t0
    this.dur = dur
    this.fmt = fmt
  }
  render(t: number) {
    const p = this.fn(clamp01((t - this.t0) / this.dur))
    this.node.textContent = this.fmt(this.from + (this.to - this.from) * p)
  }
}

export const it0 = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
export const it1 = (v: number) => v.toFixed(1).replace('.', ',')
