/**
 * La storia della hero: ogni carattere del volto è una particella che, scorrendo,
 * si riorganizza in capitoli successivi: grafico di crescita → sito → gestionale →
 * app → chat con l'AI → risultati. Sono sempre gli stessi caratteri.
 *
 * Tutto è una funzione del progresso m (0..LAST): niente stato nascosto, quindi
 * scorrendo all'indietro ogni capitolo si ricompone esattamente. Le coordinate sono
 * normalizzate nel riquadro del ritratto (0..1 su entrambi gli assi).
 */
import { BLUE, CELL_ASPECT, COBALT, COLS, FILLED, INK, LEVEL, POOLS, ROWS, SIGNAL, glyphFor } from './portraitCells'
import { BOX, STAGE_DRAWINGS, rasterize, type Cell } from './stageArt'

const BOX_RATIO = (ROWS * CELL_ASPECT) / COLS // altezza / larghezza del riquadro

/** Capitoli: 0 persona, 1 dati, 2 sito, 3 software, 4 app, 5 AI, 6 risultati. */
export const STAGES = 7
export const LAST = STAGES - 1

/* ── capitolo 1: il grafico ────────────────────────────────────────────── */
const BASE_Y = 0.83
const X0 = 0.08
const X1 = 0.95
const HEIGHTS = [0.12, 0.19, 0.17, 0.27, 0.25, 0.38, 0.46, 0.54, 0.65, 0.76]
const N_BARS = HEIGHTS.length
const SLOT = (X1 - X0) / N_BARS
const BAR_W = SLOT * 0.66
const GRID = 0.85 // passo dei caratteri nelle barre, in celle del ritratto

/** Punti di ancoraggio (coordinate normalizzate) per le etichette sul grafico. */
export const CHART_ANCHORS = {
  fatturato: { x: X0 + (N_BARS - 0.5) * SLOT - 0.3, y: BASE_Y - HEIGHTS[N_BARS - 1] - 0.13 },
  richieste: { x: X0 + 5.5 * SLOT - 0.2, y: BASE_Y - HEIGHTS[5] - 0.2 },
  ore: { x: X0 + 1.5 * SLOT - 0.13, y: BASE_Y - HEIGHTS[1] - 0.22 },
}

/** Etichette dei capitoli 2..5 (coordinate in frazione del riquadro). */
const at = (u: number, v: number) => ({ x: u, y: v / BOX })
export const STAGE_CHIPS: Record<number, Array<{ label: string; x: number; y: number; tone?: 'signal' }>> = {
  2: [
    { label: 'Veloce', ...at(0.8, 0.12) },
    { label: 'SEO', ...at(0.0, 0.5) },
    { label: 'Più richieste', ...at(0.62, 0.66), tone: 'signal' },
  ],
  3: [
    { label: 'Ordini', ...at(0.55, 0.24) },
    { label: 'Fatture', ...at(0.0, 0.52) },
    { label: 'Magazzino', ...at(0.62, 0.9), tone: 'signal' },
  ],
  4: [
    { label: 'Life OS', ...at(0.0, 0.26) },
    { label: 'Salù', ...at(0.72, 0.46), tone: 'signal' },
  ],
  5: [
    { label: 'ChatGPT', ...at(0.02, 0.1) },
    { label: 'Claude', ...at(0.3, 0.93) },
    { label: 'MCP', ...at(0.68, 0.12), tone: 'signal' },
  ],
}

/** Posizione delle tre schede dei risultati (frazione del riquadro). */
export const RESULT_CARDS = [0.14, 0.4, 0.66].map((v) => ({ top: v / BOX, height: 0.22 / BOX }))

const EYES = { x: 0.5, y: 0.33 } // da qui parte la prima onda d'urto
const CENTER = { x: 0.5, y: 0.5 }

/* ── glifi ─────────────────────────────────────────────────────────────── */
const CHART_POOL = ['€', '%', 'Σ', '+', '$', '↗', 'Δ']
const GLYPHS: string[] = (() => {
  const set = new Set<string>()
  for (const mode of ['code', 'business'] as const) for (const pool of POOLS[mode]) for (const g of pool) set.add(g)
  for (const g of CHART_POOL) set.add(g)
  return [...set]
})()
const GLYPH_INDEX = new Map(GLYPHS.map((g, i) => [g, i]))
const gi = (g: string) => GLYPH_INDEX.get(g) ?? 0

/* ── dati delle particelle ─────────────────────────────────────────────── */
type Stage = {
  x: Float32Array
  y: Float32Array
  g: Uint8Array
  col: Uint8Array // 0 inchiostro, 1 cobalto, 2 segnale
  a: Float32Array
  s: Float32Array
}
type Link = { delay: Float32Array; sx: Float32Array; sy: Float32Array; rnd: Float32Array; origin: { x: number; y: number } }
type Morph = { count: number; stages: Stage[]; links: Link[] }

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Target = { x: number; y: number; color: number; alpha: number; g: number; scale: number }

function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

/** Il grafico di crescita: barre, linea di tendenza e assi, fatti di caratteri. */
function chartTargets(rand: () => number): Target[] {
  const out: Target[] = []
  const sx = GRID / COLS
  const sy = GRID / ROWS
  for (let k = 0; k < N_BARS; k++) {
    const left = X0 + k * SLOT + (SLOT - BAR_W) / 2
    const h = HEIGHTS[k]
    const nx = Math.max(2, Math.round(BAR_W / sx))
    const ny = Math.max(2, Math.round(h / sy))
    for (let j = 0; j < ny; j++) {
      const rowT = j / (ny - 1)
      for (let i = 0; i < nx; i++) {
        const top = j === ny - 1
        out.push({
          x: left + ((i + 0.5) / nx) * BAR_W + (rand() - 0.5) * sx * 0.3,
          y: BASE_Y - ((j + 0.5) / ny) * h + (rand() - 0.5) * sy * 0.3,
          color: top ? 2 : 1,
          alpha: top ? 1 : 0.38 + 0.62 * Math.pow(rowT, 0.8),
          g: gi(CHART_POOL[Math.floor(rand() * CHART_POOL.length)]),
          scale: 0.95,
        })
      }
    }
  }
  const ctrl = HEIGHTS.map((h, k) => ({ x: X0 + (k + 0.5) * SLOT, y: BASE_Y - h - 0.055 }))
  const pts = [{ x: ctrl[0].x - SLOT, y: ctrl[0].y + 0.03 }, ...ctrl, { x: ctrl[N_BARS - 1].x + SLOT * 0.6, y: ctrl[N_BARS - 1].y - 0.07 }]
  const LINE_N = 190
  for (let n = 0; n < LINE_N; n++) {
    const u = (n / (LINE_N - 1)) * (pts.length - 3)
    const seg = Math.min(pts.length - 4, Math.floor(u))
    const t = u - seg
    out.push({
      x: catmull(pts[seg].x, pts[seg + 1].x, pts[seg + 2].x, pts[seg + 3].x, t),
      y: catmull(pts[seg].y, pts[seg + 1].y, pts[seg + 2].y, pts[seg + 3].y, t),
      color: 2,
      alpha: 1,
      g: gi(n % 9 === 8 ? '↗' : '+'),
      scale: 1.35,
    })
  }
  for (let x = X0 - 0.03; x <= X1 + 0.01; x += 1.4 / COLS) out.push({ x, y: BASE_Y + 0.028, color: 0, alpha: 0.55, g: gi('-'), scale: 0.95 })
  for (let y = 0.1; y <= BASE_Y + 0.028; y += 1.7 / ROWS) out.push({ x: X0 - 0.03, y, color: 0, alpha: 0.4, g: gi(':'), scale: 0.95 })
  return out
}

/** Un disegno letto sulla griglia → bersagli: più la cella è piena, più il glifo è denso. */
function cellTargets(cells: Cell[], pool: 'code' | 'business', rand: () => number): Target[] {
  return cells.map((c) => {
    const level = Math.max(2, Math.min(9, Math.round(2 + c.a * 7)))
    const p = POOLS[pool][level - 1]
    return {
      x: c.x,
      y: c.y,
      color: c.color,
      alpha: 0.5 + 0.5 * Math.pow(level / 9, 0.8),
      g: gi(p[Math.floor(rand() * p.length)]),
      scale: 1.18,
    }
  })
}

/** Porta i bersagli esattamente a `n`: toglie i più deboli, o aggiunge particelle invisibili vicine alla forma. */
function fit(list: Target[], n: number, rand: () => number): Target[] {
  let out = list
  if (out.length > n) {
    out = out.slice().sort((a, b) => b.alpha + rand() * 0.02 - (a.alpha + rand() * 0.02)).slice(0, n)
  }
  const real = out.length
  while (out.length < n) {
    const ref = out[Math.floor(rand() * real)] ?? { x: 0.5, y: 0.5 }
    const ember = rand() < 0.015
    out.push({
      x: ref.x + (rand() - 0.5) * 0.05,
      y: ref.y + (rand() - 0.5) * 0.05,
      color: 1,
      alpha: ember ? 0.16 : 0,
      g: gi(CHART_POOL[Math.floor(rand() * CHART_POOL.length)]),
      scale: 0.9,
    })
  }
  return out
}

let cache: Morph | null = null

export function getMorph(): Morph {
  if (cache) return cache
  const rand = rng(20260612)
  const np = FILLED.length

  // capitoli 1..6 (il capitolo 0 è il ritratto)
  const lists: Target[][] = [
    chartTargets(rand),
    cellTargets(rasterize(STAGE_DRAWINGS[0]), 'code', rand),
    cellTargets(rasterize(STAGE_DRAWINGS[1]), 'code', rand),
    cellTargets(rasterize(STAGE_DRAWINGS[2]), 'code', rand),
    cellTargets(rasterize(STAGE_DRAWINGS[3]), 'code', rand),
    cellTargets(rasterize(STAGE_DRAWINGS[4]), 'business', rand),
  ].map((l) => fit(l, np, rand))

  // capitolo 0: il ritratto, con i caratteri ordinati per colonna (da sinistra, dal basso)
  const src = FILLED.map((i) => {
    const r = (i / COLS) | 0
    return { i, c: i - r * COLS, r }
  }).sort((a, b) => a.c - b.c || b.r - a.r)

  const mk = (): Stage => ({
    x: new Float32Array(np),
    y: new Float32Array(np),
    g: new Uint8Array(np),
    col: new Uint8Array(np),
    a: new Float32Array(np),
    s: new Float32Array(np),
  })
  const stages: Stage[] = [mk()]
  for (let k = 0; k < np; k++) {
    const { i, c, r } = src[k]
    const s0 = stages[0]
    s0.x[k] = (c + 0.5) / COLS
    s0.y[k] = (r + 0.55) / ROWS
    s0.g[k] = gi(glyphFor('code', i))
    s0.col[k] = BLUE[i] ? 1 : 0
    s0.a[k] = 0.3 + 0.7 * Math.pow(LEVEL[i] / 9, 0.85)
    s0.s[k] = 1
  }

  // ogni capitolo: stesso criterio di trasporto (colonna per colonna) dal precedente
  const key = (x: number, y: number) => Math.round(x * COLS) * 4 + (1 - y)
  for (let s = 1; s < STAGES; s++) {
    const prev = stages[s - 1]
    const order = Array.from({ length: np }, (_, k) => k).sort((a, b) => key(prev.x[a], prev.y[a]) - key(prev.x[b], prev.y[b]))
    const tgt = lists[s - 1].slice().sort((a, b) => key(a.x, a.y) - key(b.x, b.y))
    const st = mk()
    for (let n = 0; n < np; n++) {
      const j = order[n]
      const t = tgt[n]
      st.x[j] = t.x
      st.y[j] = t.y
      st.g[j] = t.g
      st.col[j] = t.color
      st.a[j] = t.alpha
      st.s[j] = t.scale
    }
    stages.push(st)
  }

  // ogni passaggio: ritardo (l'onda parte dall'origine) e piccola spirale
  const links: Link[] = []
  for (let s = 0; s < LAST; s++) {
    const A = stages[s]
    const B = stages[s + 1]
    const origin = s === 0 ? EYES : CENTER
    const link: Link = { delay: new Float32Array(np), sx: new Float32Array(np), sy: new Float32Array(np), rnd: new Float32Array(np), origin }
    const dist = new Float32Array(np)
    let maxD = 0
    for (let k = 0; k < np; k++) {
      const dx = B.x[k] - A.x[k]
      const dy = B.y[k] - A.y[k]
      const len = Math.hypot(dx, dy * BOX_RATIO) || 1
      const swirl = (rand() - 0.5) * 0.18
      link.sx[k] = ((-dy * BOX_RATIO) / len) * swirl
      link.sy[k] = ((dx / len) * swirl) / BOX_RATIO
      link.rnd[k] = rand()
      const mx = (A.x[k] + B.x[k]) / 2
      const my = (A.y[k] + B.y[k]) / 2
      dist[k] = Math.hypot(mx - origin.x, (my - origin.y) * BOX_RATIO)
      if (dist[k] > maxD) maxD = dist[k]
    }
    for (let k = 0; k < np; k++) link.delay[k] = 0.8 * (dist[k] / maxD) + 0.2 * link.rnd[k]
    links.push(link)
  }

  cache = { count: np, stages, links }
  return cache
}

/** Prepara i dati nei momenti di quiete: il primo scroll non deve far scattare nulla. */
export function warmMorph() {
  const run = () => {
    try {
      getMorph()
    } catch {
      /* i capitoli si preparano comunque al primo uso */
    }
  }
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 2500 })
  else window.setTimeout(run, 1200)
}

/* ── atlante di sprite: un glifo per colore, disegnato con drawImage ───── */
export type Atlas = { canvas: HTMLCanvasElement; px: number; css: number; k: number }

const COLORS = [INK, COBALT, SIGNAL]

export function buildAtlas(ch: number, dpr: number): Atlas {
  const k = 1.5 // sprite a risoluzione maggiore per poterli ingrandire in volo
  const fontCss = ch * 0.8 * k
  const css = Math.ceil(fontCss * 1.3)
  const px = Math.ceil(css * dpr)
  const cv = document.createElement('canvas')
  cv.width = px * GLYPHS.length
  cv.height = px * COLORS.length
  const ctx = cv.getContext('2d')
  if (ctx) {
    ctx.font = `500 ${fontCss * dpr}px "JetBrains Mono", ui-monospace, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let c = 0; c < COLORS.length; c++) {
      ctx.fillStyle = COLORS[c]
      for (let g = 0; g < GLYPHS.length; g++) ctx.fillText(GLYPHS[g], g * px + px / 2, c * px + px / 2)
    }
  }
  return { canvas: cv, px, css, k }
}

/* ── il mouse sposta i caratteri di ogni capitolo, come sul ritratto ───── */
export type Fx = {
  ox: Float32Array // spostamento in px
  oy: Float32Array
  vx: Float32Array // velocità
  vy: Float32Array
  px: Float32Array // ultima posizione disegnata (px), -1e5 se la particella non si vede
  py: Float32Array
  busy: boolean
}

export function makeFx(n: number): Fx {
  return { ox: new Float32Array(n), oy: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n), px: new Float32Array(n).fill(-1e5), py: new Float32Array(n).fill(-1e5), busy: false }
}

/** Una spinta radiale attorno a (x, y), in pixel del riquadro: stessa legge del ritratto. */
export function morphImpulse(fx: Fx, x: number, y: number, radius: number, strength: number, kick: number) {
  const { px, py, vx, vy } = fx
  const r2 = radius * radius
  for (let j = 0; j < px.length; j++) {
    const dx = px[j] - x
    const dy = py[j] - y
    const d2 = dx * dx + dy * dy
    if (d2 > r2 || d2 < 1e-6) continue
    const d = Math.sqrt(d2)
    const f = (1 - d / radius) * (1 - d / radius)
    const k = f * (strength + kick)
    vx[j] += (dx / d) * k
    vy[j] += (dy / d) * k
  }
  fx.busy = true
}

/** Piccoli urti casuali: la scena ferma continua a vibrare appena. */
export function morphFlicker(fx: Fx, n: number, amp: number) {
  const len = fx.px.length
  for (let k = 0; k < n; k++) {
    const j = (Math.random() * len) | 0
    if (fx.px[j] < -1e4) continue
    fx.vx[j] += (Math.random() - 0.5) * amp
    fx.vy[j] += (Math.random() - 0.5) * amp
    fx.busy = true
  }
}

/** Molla con smorzamento, un passo per fotogramma (come sul ritratto). */
export function stepFx(fx: Fx) {
  if (!fx.busy) return
  const { ox, oy, vx, vy } = fx
  let any = false
  for (let j = 0; j < ox.length; j++) {
    const a = ox[j]
    const b = oy[j]
    const c = vx[j]
    const d = vy[j]
    if (a === 0 && b === 0 && c === 0 && d === 0) continue
    const nvx = (c - a * 0.07) * 0.87
    const nvy = (d - b * 0.07) * 0.87
    const nox = a + nvx
    const noy = b + nvy
    if (Math.abs(nox) < 0.04 && Math.abs(noy) < 0.04 && Math.abs(nvx) < 0.04 && Math.abs(nvy) < 0.04) {
      ox[j] = 0
      oy[j] = 0
      vx[j] = 0
      vy[j] = 0
    } else {
      ox[j] = nox
      oy[j] = noy
      vx[j] = nvx
      vy[j] = nvy
      any = true
    }
  }
  fx.busy = any
}

export function clearFx(fx: Fx) {
  fx.ox.fill(0)
  fx.oy.fill(0)
  fx.vx.fill(0)
  fx.vy.fill(0)
  fx.px.fill(-1e5)
  fx.py.fill(-1e5)
  fx.busy = false
}

const DUR = 0.36
const SPAN = 1 - DUR

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const ease = (q: number) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2)

/** Disegna tutte le particelle al progresso `m` (0..LAST). */
export function drawMorph(ctx: CanvasRenderingContext2D, W: number, H: number, m: number, atlas: Atlas, fx?: Fx) {
  const M = getMorph()
  const mm = m < 0 ? 0 : m > LAST ? LAST : m
  const si = Math.min(LAST - 1, Math.floor(mm))
  const t = mm - si
  const A = M.stages[si]
  const B = M.stages[si + 1]
  const L = M.links[si]
  const { canvas, px, css, k } = atlas
  const base = css / k
  for (let j = 0; j < M.count; j++) {
    const q = clamp01((t - L.delay[j] * SPAN) / DUR)
    const bell = Math.sin(Math.PI * q)
    const e = ease(q)
    const rnd = L.rnd[j]

    const a0 = A.a[j]
    const a1 = B.a[j]
    const alpha = (a0 + (a1 - a0) * e) * (1 - 0.35 * bell)
    if (alpha < 0.02) {
      if (fx) fx.px[j] = -1e5
      continue
    }

    let color: number
    if (q <= 0) color = A.col[j]
    else if (q >= 1) color = B.col[j]
    else color = rnd < 0.16 ? 2 : 1

    const glyph = q < 0.5 ? A.g[j] : B.g[j]
    const scale = A.s[j] + (B.s[j] - A.s[j]) * e + (0.3 * rnd - 0.28) * bell
    const size = base * scale

    let x = (A.x[j] + (B.x[j] - A.x[j]) * e + L.sx[j] * bell) * W
    let y = (A.y[j] + (B.y[j] - A.y[j]) * e + L.sy[j] * bell) * H
    if (fx) {
      x += fx.ox[j]
      y += fx.oy[j]
      fx.px[j] = x
      fx.py[j] = y
    }
    ctx.globalAlpha = alpha
    ctx.drawImage(canvas, glyph * px, color * px, px, px, x - size / 2, y - size / 2, size, size)
  }
  ctx.globalAlpha = 1

  // anello dell'onda che parte dall'origine del passaggio
  const front = t / SPAN
  if (t > 0.002 && front < 1.15) {
    const maxR = 0.62 * W
    const r = Math.min(1.1, front) * maxR
    const fade = 1 - clamp01((front - 0.7) / 0.45)
    ctx.save()
    ctx.strokeStyle = COBALT
    ctx.lineWidth = 1.5
    ctx.globalAlpha = 0.32 * fade
    ctx.beginPath()
    ctx.arc(L.origin.x * W, L.origin.y * H, r, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 10
    ctx.globalAlpha = 0.07 * fade
    ctx.stroke()
    ctx.restore()
  }
}
