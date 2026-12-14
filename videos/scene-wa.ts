import { CELL_ASPECT, COLS, ROWS } from '../src/components/hero/portraitCells'
import { buildAtlas, drawMorph, getMorph } from '../src/components/hero/portraitMorph'
import { el, place, type Ctx, type Scene } from './common'
import { recolorAtlas } from './kinetic'

/**
 * Copertina per WhatsApp Business (1920×1080, 16:9): un solo fotogramma.
 * WhatsApp non dichiara una misura ufficiale: l'immagine viene ritagliata a banner e la foto
 * del profilo ne copre la parte bassa. Per questo il testo sta tutto a sinistra, nella fascia
 * centrale (resta intero anche se il banner viene ritagliato a 2,4:1), grande (sul telefono il banner è largo ~390 px),
 * e la fascia bassa resta libera.
 */
export function sceneWa(frame: HTMLElement, c: Ctx, dark: boolean): Scene {
  const { W, H, u } = c
  if (dark) frame.classList.add('dk')
  const RATIO = (ROWS * CELL_ASPECT) / COLS

  // ritratto a destra, che esce dal bordo
  const sh = H * 1.12
  const sw = sh / RATIO
  const sx = W - sw + 6 * u
  const sy = H * 0.02
  const stage = el('div', 'stage', frame)
  place(stage, sx, sy, sw, sh)
  const canvas = el('canvas', '', stage)
  canvas.width = Math.round(sw)
  canvas.height = Math.round(sh)
  canvas.style.width = `${sw}px`
  canvas.style.height = `${sh}px`
  if (dark) canvas.style.filter = 'brightness(1.5) contrast(1.08)'
  const g = canvas.getContext('2d') as CanvasRenderingContext2D
  const atlas = buildAtlas(sh / ROWS, 1)
  if (dark) recolorAtlas(atlas, ['#F2F0EB', '#7C90FF', '#FF6B3D'])
  getMorph()
  drawMorph(g, sw, sh, 0, atlas)

  const left = 8 * u
  const ink = dark ? '#F2F0EB' : '#080B14'
  const soft = dark ? 'rgba(242,240,235,.62)' : 'rgba(8,11,20,.58)'
  const accent = dark ? '#8CA0FF' : '#2341F5'

  const role = el('p', 'mono', frame, 'Consulente business e informatico')
  role.style.cssText = `position:absolute;left:${left}px;top:${14 * u}px;font-size:${2.3 * u}px;letter-spacing:.2em;text-transform:uppercase;color:${soft};font-weight:500;`

  const h = el('div', 'kn', frame)
  place(h, left, 21 * u, 80 * u)
  h.style.fontSize = `${12.6 * u}px`
  h.innerHTML = `<div>Business</div><div>× <span class="serif" style="color:${accent}">tecnologia.</span></div>`

  const row = el('div', 'abs', frame)
  row.style.cssText = `left:${left}px;top:${54 * u}px;display:flex;gap:${1.5 * u}px;`
  for (const t of ['Siti', 'Software', 'App', 'AI']) {
    const p = el('span', '', row, t)
    p.style.cssText = `font:600 ${3.1 * u}px 'Hanken Grotesk',sans-serif;letter-spacing:-.01em;color:${ink};padding:.34em .85em .4em;border-radius:999px;border:${0.18 * u}px solid ${dark ? 'rgba(242,240,235,.3)' : 'rgba(8,11,20,.22)'};background:${dark ? 'rgba(242,240,235,.07)' : 'rgba(242,240,235,.7)'};`
  }
  const url = el('p', 'mono', frame, 'marcovittorino.com')
  url.style.cssText = `position:absolute;left:${left}px;top:${64.5 * u}px;font-size:${2.6 * u}px;letter-spacing:.12em;color:${accent};font-weight:500;`

  return { duration: 1, cues: [], seek: () => undefined }
}
