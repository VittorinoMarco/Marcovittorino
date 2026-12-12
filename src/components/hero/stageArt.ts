/**
 * I capitoli della storia della hero, disegnati come piccole illustrazioni e poi
 * "letti" sulla stessa griglia di caratteri del ritratto: ogni cella con inchiostro
 * diventa un carattere (più è piena, più il glifo è denso).
 *
 * Si disegna in unità di larghezza: x va da 0 a 1, y da 0 a BOX (≈1,064, l'altezza del
 * riquadro). Nessun testo: le etichette sono HTML sopra il canvas.
 */
import { CELL_ASPECT, COBALT, COLS, INK, ROWS, SIGNAL } from './portraitCells'

export const BOX = (ROWS * CELL_ASPECT) / COLS

export type Cell = { x: number; y: number; a: number; color: number }

const PX = 5 // pixel per larghezza di cella nel disegno di appoggio

type G = CanvasRenderingContext2D
type Pt = [number, number]

const COLORS: Array<[number, number, number]> = [
  [10, 14, 26],
  [35, 65, 245],
  [255, 90, 44],
]

function rrPath(g: G, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  if (typeof g.roundRect === 'function') g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)))
  else g.rect(x, y, w, h)
}
function fill(g: G, x: number, y: number, w: number, h: number, r: number, color: string, alpha = 1) {
  rrPath(g, x, y, w, h, r)
  g.globalAlpha = alpha
  g.fillStyle = color
  g.fill()
}
function frame(g: G, x: number, y: number, w: number, h: number, r: number, color: string, lw = 0.008, alpha = 1) {
  rrPath(g, x, y, w, h, r)
  g.globalAlpha = alpha
  g.strokeStyle = color
  g.lineWidth = lw
  g.stroke()
}
const bar = (g: G, x: number, y: number, w: number, h: number, color = INK, alpha = 0.5) => fill(g, x, y, w, h, h / 2, color, alpha)
/** "scava" una barra da una forma piena: il testo chiaro su fondo scuro */
function carve(g: G, x: number, y: number, w: number, h: number) {
  g.globalCompositeOperation = 'destination-out'
  fill(g, x, y, w, h, h / 2, '#000', 0.9)
  g.globalCompositeOperation = 'source-over'
}
function poly(g: G, pts: Pt[], color: string, lw: number, alpha = 1, dash?: number[]) {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.globalAlpha = alpha
  g.strokeStyle = color
  g.lineWidth = lw
  g.setLineDash(dash ?? [])
  g.stroke()
  g.setLineDash([])
}
function dot(g: G, x: number, y: number, r: number, color: string, alpha = 1) {
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.globalAlpha = alpha
  g.fillStyle = color
  g.fill()
}
function arc(g: G, x: number, y: number, r: number, a0: number, a1: number, color: string, lw: number, alpha = 1) {
  g.beginPath()
  g.arc(x, y, r, a0, a1)
  g.globalAlpha = alpha
  g.strokeStyle = color
  g.lineWidth = lw
  g.stroke()
}
function windowBar(g: G, x0: number, x1: number, y0: number, withUrl: boolean) {
  poly(g, [[x0, y0 + 0.07], [x1, y0 + 0.07]], INK, 0.006, 0.5)
  dot(g, x0 + 0.04, y0 + 0.035, 0.011, SIGNAL, 0.95)
  dot(g, x0 + 0.072, y0 + 0.035, 0.011, INK, 0.45)
  dot(g, x0 + 0.104, y0 + 0.035, 0.011, COBALT, 0.8)
  if (withUrl) frame(g, 0.31, y0 + 0.016, 0.38, 0.039, 0.02, INK, 0.006, 0.55)
}

/* ── capitolo 2: il sito ───────────────────────────────────────────────── */
function drawSite(g: G) {
  const x0 = 0.07
  const x1 = 0.93
  const y0 = 0.15
  frame(g, x0, y0, x1 - x0, 0.75, 0.035, INK, 0.011, 1)
  windowBar(g, x0, x1, y0, true)
  // navigazione
  fill(g, 0.1, 0.262, 0.034, 0.034, 0.008, COBALT, 0.95)
  for (let i = 0; i < 3; i++) bar(g, 0.56 + i * 0.085, 0.272, 0.058, 0.013, INK, 0.5)
  fill(g, 0.82, 0.258, 0.085, 0.042, 0.021, SIGNAL, 0.95)
  // titolo e testo
  fill(g, 0.1, 0.345, 0.4, 0.04, 0.012, INK, 0.95)
  fill(g, 0.1, 0.398, 0.29, 0.04, 0.012, INK, 0.95)
  bar(g, 0.1, 0.468, 0.38, 0.013, INK, 0.45)
  bar(g, 0.1, 0.495, 0.34, 0.013, INK, 0.45)
  bar(g, 0.1, 0.522, 0.25, 0.013, INK, 0.45)
  // bottoni
  fill(g, 0.1, 0.565, 0.17, 0.056, 0.028, SIGNAL, 0.98)
  frame(g, 0.29, 0.565, 0.14, 0.056, 0.028, INK, 0.007, 0.7)
  // visuale: grafico che sale
  fill(g, 0.56, 0.32, 0.34, 0.3, 0.025, COBALT, 0.13)
  frame(g, 0.56, 0.32, 0.34, 0.3, 0.025, COBALT, 0.008, 0.9)
  const hs = [0.05, 0.075, 0.07, 0.11, 0.14, 0.18]
  hs.forEach((h, i) => fill(g, 0.585 + i * 0.047, 0.59 - h, 0.03, h, 0.006, COBALT, 0.65))
  poly(g, [[0.585, 0.5], [0.64, 0.47], [0.69, 0.48], [0.75, 0.41], [0.8, 0.39], [0.87, 0.34]], SIGNAL, 0.012, 1)
  dot(g, 0.87, 0.34, 0.016, SIGNAL, 1)
  // tre schede
  for (let i = 0; i < 3; i++) {
    const x = 0.1 + i * 0.275
    const hot = i === 2
    if (hot) fill(g, x, 0.68, 0.25, 0.19, 0.022, SIGNAL, 0.15)
    frame(g, x, 0.68, 0.25, 0.19, 0.022, hot ? SIGNAL : INK, 0.007, hot ? 0.95 : 0.65)
    dot(g, x + 0.04, 0.73, 0.02, hot ? SIGNAL : COBALT, 0.95)
    bar(g, x + 0.03, 0.78, 0.17, 0.013, INK, 0.55)
    bar(g, x + 0.03, 0.806, 0.12, 0.013, INK, 0.35)
    bar(g, x + 0.03, 0.832, 0.14, 0.013, INK, 0.35)
  }
  // cursore
  poly(g, [[0.235, 0.585], [0.235, 0.665], [0.256, 0.645], [0.272, 0.683], [0.289, 0.675], [0.272, 0.637], [0.298, 0.632], [0.235, 0.585]], INK, 0.006, 1)
  g.beginPath()
  g.moveTo(0.235, 0.585)
  g.lineTo(0.235, 0.665)
  g.lineTo(0.256, 0.645)
  g.lineTo(0.272, 0.683)
  g.lineTo(0.289, 0.675)
  g.lineTo(0.272, 0.637)
  g.lineTo(0.298, 0.632)
  g.closePath()
  g.globalAlpha = 0.95
  g.fillStyle = INK
  g.fill()
}

/* ── capitolo 3: il gestionale ─────────────────────────────────────────── */
function drawDashboard(g: G) {
  const x0 = 0.07
  const x1 = 0.93
  const y0 = 0.15
  frame(g, x0, y0, x1 - x0, 0.75, 0.035, INK, 0.011, 1)
  windowBar(g, x0, x1, y0, false)
  bar(g, 0.31, y0 + 0.029, 0.16, 0.013, INK, 0.45)
  // barra laterale
  fill(g, x0 + 0.006, y0 + 0.076, 0.165, 0.668, 0.02, INK, 0.1)
  const menu = [0.29, 0.34, 0.39, 0.44, 0.49, 0.54]
  menu.forEach((y, i) => {
    if (i === 1) fill(g, 0.088, y - 0.014, 0.13, 0.038, 0.012, COBALT, 0.85)
    dot(g, 0.108, y + 0.005, 0.009, i === 1 ? SIGNAL : INK, i === 1 ? 1 : 0.5)
    bar(g, 0.13, y - 0.001, 0.07, 0.012, INK, i === 1 ? 0.9 : 0.5)
  })
  fill(g, 0.095, 0.79, 0.115, 0.07, 0.014, SIGNAL, 0.16)
  frame(g, 0.095, 0.79, 0.115, 0.07, 0.014, SIGNAL, 0.006, 0.9)
  // tre indicatori
  for (let i = 0; i < 3; i++) {
    const x = 0.265 + i * 0.22
    frame(g, x, 0.255, 0.2, 0.125, 0.018, INK, 0.007, 0.7)
    bar(g, x + 0.02, 0.275, 0.07, 0.011, INK, 0.45)
    fill(g, x + 0.02, 0.305, 0.1, 0.03, 0.01, i === 1 ? SIGNAL : COBALT, 0.95)
    poly(g, [[x + 0.13, 0.355], [x + 0.145, 0.34], [x + 0.158, 0.348], [x + 0.178, 0.318]], i === 1 ? SIGNAL : COBALT, 0.008, 0.9)
  }
  // tabella
  frame(g, 0.265, 0.41, 0.64, 0.45, 0.02, INK, 0.007, 0.65)
  fill(g, 0.268, 0.413, 0.634, 0.045, 0.016, INK, 0.16)
  bar(g, 0.29, 0.43, 0.06, 0.011, INK, 0.7)
  bar(g, 0.43, 0.43, 0.08, 0.011, INK, 0.7)
  bar(g, 0.6, 0.43, 0.06, 0.011, INK, 0.7)
  bar(g, 0.77, 0.43, 0.07, 0.011, INK, 0.7)
  for (let i = 0; i < 5; i++) {
    const y = 0.495 + i * 0.07
    if (i === 1) {
      fill(g, 0.272, y - 0.024, 0.626, 0.055, 0.014, SIGNAL, 0.13)
      frame(g, 0.272, y - 0.024, 0.626, 0.055, 0.014, SIGNAL, 0.006, 0.85)
    } else if (i > 0) poly(g, [[0.275, y - 0.03], [0.895, y - 0.03]], INK, 0.004, 0.25)
    bar(g, 0.29, y - 0.006, 0.09 - (i % 2) * 0.02, 0.013, INK, 0.7)
    bar(g, 0.43, y - 0.006, 0.12 + (i % 3) * 0.015, 0.013, INK, 0.4)
    bar(g, 0.6, y - 0.006, 0.07, 0.013, INK, 0.4)
    const warm = i === 1 || i === 3
    fill(g, 0.765, y - 0.016, 0.1, 0.034, 0.017, warm ? SIGNAL : COBALT, 0.9)
    carve(g, 0.785, y - 0.004, 0.06, 0.01)
  }
}

/* ── capitolo 4: l'app ─────────────────────────────────────────────────── */
function drawApp(g: G) {
  // telefono
  frame(g, 0.33, 0.13, 0.34, 0.8, 0.065, INK, 0.013, 1)
  fill(g, 0.435, 0.157, 0.13, 0.022, 0.011, INK, 0.95)
  bar(g, 0.375, 0.235, 0.15, 0.016, INK, 0.7)
  dot(g, 0.623, 0.243, 0.02, COBALT, 0.95)
  // anello
  const cx = 0.5
  const cy = 0.43
  arc(g, cx, cy, 0.105, 0, Math.PI * 2, INK, 0.02, 0.18)
  arc(g, cx, cy, 0.105, -Math.PI / 2, Math.PI * 1.02, COBALT, 0.024, 1)
  dot(g, cx + Math.cos(Math.PI * 1.02) * 0.105, cy + Math.sin(Math.PI * 1.02) * 0.105, 0.017, SIGNAL, 1)
  fill(g, 0.44, 0.415, 0.12, 0.034, 0.014, INK, 0.9)
  // righe
  for (let i = 0; i < 3; i++) {
    const y = 0.61 + i * 0.072
    frame(g, 0.365, y, 0.27, 0.055, 0.014, INK, 0.006, 0.6)
    dot(g, 0.396, y + 0.0275, 0.014, i === 1 ? SIGNAL : COBALT, 0.95)
    bar(g, 0.43, y + 0.017, 0.1 - i * 0.012, 0.012, INK, 0.55)
    bar(g, 0.57, y + 0.017, 0.037, 0.012, INK, 0.35)
  }
  poly(g, [[0.38, 0.87], [0.62, 0.87]], INK, 0.005, 0.4)
  for (let i = 0; i < 4; i++) dot(g, 0.395 + i * 0.07, 0.9, 0.011, i === 0 ? COBALT : INK, i === 0 ? 1 : 0.45)
  // schede che gli orbitano attorno
  fill(g, 0.05, 0.3, 0.2, 0.17, 0.02, COBALT, 0.1)
  frame(g, 0.05, 0.3, 0.2, 0.17, 0.02, COBALT, 0.008, 0.95)
  poly(g, [[0.075, 0.425], [0.1, 0.4], [0.13, 0.415], [0.16, 0.36], [0.2, 0.37], [0.225, 0.335]], SIGNAL, 0.01, 1)
  bar(g, 0.075, 0.325, 0.07, 0.011, INK, 0.5)
  frame(g, 0.75, 0.5, 0.2, 0.2, 0.02, INK, 0.008, 0.7)
  for (let i = 0; i < 4; i++) fill(g, 0.775 + i * 0.043, 0.67 - [0.05, 0.08, 0.04, 0.11][i], 0.027, [0.05, 0.08, 0.04, 0.11][i], 0.005, i === 3 ? SIGNAL : COBALT, 0.85)
  bar(g, 0.775, 0.525, 0.08, 0.011, INK, 0.5)
  frame(g, 0.7, 0.2, 0.25, 0.1, 0.025, INK, 0.008, 0.7)
  dot(g, 0.735, 0.25, 0.015, SIGNAL, 1)
  bar(g, 0.765, 0.236, 0.14, 0.012, INK, 0.5)
  bar(g, 0.765, 0.262, 0.09, 0.012, INK, 0.3)
  poly(g, [[0.25, 0.4], [0.33, 0.4]], COBALT, 0.005, 0.7, [0.012, 0.014])
  poly(g, [[0.67, 0.6], [0.75, 0.6]], COBALT, 0.005, 0.7, [0.012, 0.014])
  poly(g, [[0.67, 0.27], [0.7, 0.25]], COBALT, 0.005, 0.7, [0.012, 0.014])
}

/* ── capitolo 5: la chat con l'AI e gli strumenti collegati ────────────── */
function drawChat(g: G) {
  frame(g, 0.06, 0.15, 0.56, 0.75, 0.035, INK, 0.011, 1)
  poly(g, [[0.06, 0.215], [0.62, 0.215]], INK, 0.006, 0.5)
  dot(g, 0.095, 0.183, 0.011, SIGNAL, 0.95)
  dot(g, 0.127, 0.183, 0.011, INK, 0.45)
  dot(g, 0.159, 0.183, 0.011, COBALT, 0.8)
  // tu
  fill(g, 0.27, 0.25, 0.32, 0.105, 0.035, COBALT, 0.95)
  carve(g, 0.3, 0.278, 0.22, 0.012)
  carve(g, 0.3, 0.305, 0.14, 0.012)
  // l'assistente
  frame(g, 0.09, 0.39, 0.38, 0.13, 0.03, INK, 0.008, 0.85)
  bar(g, 0.115, 0.418, 0.28, 0.012, INK, 0.55)
  bar(g, 0.115, 0.445, 0.2, 0.012, INK, 0.4)
  fill(g, 0.115, 0.48, 0.15, 0.027, 0.0135, SIGNAL, 0.95)
  carve(g, 0.133, 0.489, 0.1, 0.009)
  // il risultato
  frame(g, 0.09, 0.56, 0.44, 0.16, 0.03, INK, 0.008, 0.85)
  ;[0.06, 0.09, 0.075, 0.115].forEach((h, i) => fill(g, 0.12 + i * 0.05, 0.69 - h, 0.032, h, 0.006, i === 3 ? SIGNAL : COBALT, 0.85))
  bar(g, 0.33, 0.6, 0.15, 0.012, INK, 0.5)
  bar(g, 0.33, 0.628, 0.1, 0.012, INK, 0.35)
  // scrivi
  frame(g, 0.09, 0.8, 0.5, 0.06, 0.03, INK, 0.008, 0.7)
  bar(g, 0.115, 0.825, 0.18, 0.012, INK, 0.35)
  dot(g, 0.555, 0.83, 0.02, COBALT, 1)
  // gli strumenti collegati
  const ys = [0.2, 0.39, 0.58, 0.77]
  ys.forEach((y, i) => {
    poly(g, [[0.62, 0.52], [0.69, 0.52], [0.69, y + 0.07], [0.77, y + 0.07]], COBALT, 0.006, 0.75)
    fill(g, 0.77, y, 0.17, 0.14, 0.025, i === 1 ? SIGNAL : COBALT, i === 1 ? 0.18 : 0.1)
    frame(g, 0.77, y, 0.17, 0.14, 0.025, i === 1 ? SIGNAL : INK, 0.008, 0.9)
    dot(g, 0.805, y + 0.045, 0.015, i === 1 ? SIGNAL : COBALT, 1)
    bar(g, 0.83, y + 0.037, 0.075, 0.012, INK, 0.55)
    bar(g, 0.79, y + 0.09, 0.12, 0.012, INK, 0.35)
  })
  dot(g, 0.69, 0.52, 0.018, SIGNAL, 1)
  dot(g, 0.69, 0.27, 0.011, SIGNAL, 0.9)
  dot(g, 0.69, 0.66, 0.011, SIGNAL, 0.9)
}

/* ── capitolo 6: i risultati ───────────────────────────────────────────── */
function drawResults(g: G) {
  const cards: Array<{ y: number; pts: Pt[]; color: string }> = [
    { y: 0.14, color: SIGNAL, pts: [[0, 0.16], [0.12, 0.14], [0.24, 0.15], [0.36, 0.1], [0.5, 0.085], [0.64, 0.045], [0.78, 0.03], [1, 0]] },
    { y: 0.4, color: COBALT, pts: [[0, 0.17], [0.15, 0.15], [0.3, 0.12], [0.45, 0.13], [0.62, 0.08], [0.8, 0.05], [1, 0.015]] },
    { y: 0.66, color: COBALT, pts: [[0, 0.165], [0.15, 0.14], [0.3, 0.12], [0.45, 0.1], [0.62, 0.07], [0.8, 0.04], [1, 0.01]] },
  ]
  cards.forEach(({ y, pts, color }, i) => {
    frame(g, 0.08, y, 0.84, 0.22, 0.035, INK, 0.009, i === 0 ? 1 : 0.85)
    const sx = 0.55
    const sw = 0.33
    const sy = y + 0.03
    const path = pts.map(([px, py]) => [sx + px * sw, sy + 0.02 + py] as Pt)
    // area sotto la linea
    g.beginPath()
    path.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)))
    g.lineTo(sx + sw, y + 0.19)
    g.lineTo(sx, y + 0.19)
    g.closePath()
    g.globalAlpha = 0.22
    g.fillStyle = color
    g.fill()
    poly(g, path, color, 0.012, 1)
    const last = path[path.length - 1]
    dot(g, last[0], last[1], 0.017, SIGNAL, 1)
    poly(g, [[sx, y + 0.19], [sx + sw, y + 0.19]], INK, 0.005, 0.4)
  })
}

/* ── lettura: disegno → celle ──────────────────────────────────────────── */
export function rasterize(draw: (g: G) => void): Cell[] {
  const W = COLS * PX
  const H = Math.round(ROWS * PX * CELL_ASPECT)
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const g = cv.getContext('2d', { willReadFrequently: true })
  if (!g) return []
  g.setTransform(W, 0, 0, W, 0, 0)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  draw(g)
  const px = g.getImageData(0, 0, W, H).data
  const n = COLS * ROWS
  const sa = new Float32Array(n)
  const sr = new Float32Array(n)
  const sg = new Float32Array(n)
  const sb = new Float32Array(n)
  for (let y = 0; y < H; y++) {
    const r = Math.min(ROWS - 1, ((y * ROWS) / H) | 0)
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4
      const a = px[o + 3]
      if (!a) continue
      const idx = r * COLS + Math.min(COLS - 1, ((x * COLS) / W) | 0)
      sa[idx] += a
      sr[idx] += px[o] * a
      sg[idx] += px[o + 1] * a
      sb[idx] += px[o + 2] * a
    }
  }
  const area = (W / COLS) * (H / ROWS) * 255
  const out: Cell[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c
      const a = sa[i] / area
      if (a < 0.1) continue
      const R = sr[i] / sa[i]
      const Gc = sg[i] / sa[i]
      const B = sb[i] / sa[i]
      let best = 0
      let bd = Infinity
      for (let k = 0; k < 3; k++) {
        const d = (R - COLORS[k][0]) ** 2 + (Gc - COLORS[k][1]) ** 2 + (B - COLORS[k][2]) ** 2
        if (d < bd) {
          bd = d
          best = k
        }
      }
      out.push({ x: (c + 0.5) / COLS, y: (r + 0.55) / ROWS, a: Math.min(1, a), color: best })
    }
  }
  return out
}

/** Capitoli 2..6, nell'ordine della storia. */
export const STAGE_DRAWINGS: Array<(g: G) => void> = [drawSite, drawDashboard, drawApp, drawChat, drawResults]
