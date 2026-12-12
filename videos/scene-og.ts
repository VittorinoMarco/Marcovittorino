import { CELL_ASPECT, COLS, ROWS } from '../src/components/hero/portraitCells'
import { buildAtlas, drawMorph, getMorph } from '../src/components/hero/portraitMorph'
import { el, place, type Ctx, type Scene } from './common'

/** Immagine di anteprima per i social (1200×630): un solo fotogramma, nessuna animazione. */
export function sceneOg(frame: HTMLElement, c: Ctx): Scene {
  const { W, H, u } = c
  const RATIO = (ROWS * CELL_ASPECT) / COLS
  const sh = H * 1.04
  const sw = sh / RATIO
  const sx = W - sw + 1 * u
  const sy = H * 0.0

  const stage = el('div', 'stage', frame)
  place(stage, sx, sy, sw, sh)
  const canvas = el('canvas', '', stage)
  canvas.width = Math.round(sw)
  canvas.height = Math.round(sh)
  canvas.style.width = `${sw}px`
  canvas.style.height = `${sh}px`
  const g = canvas.getContext('2d') as CanvasRenderingContext2D
  const atlas = buildAtlas(sh / ROWS, 1)
  getMorph()
  drawMorph(g, sw, sh, 0, atlas)

  const left = 7 * u
  const eyebrow = el('p', 'mono', frame, 'Marco Vittorino · Consulente business e informatico')
  eyebrow.style.cssText = `position:absolute;left:${left}px;top:${9 * u}px;font-size:${1.7 * u}px;letter-spacing:.18em;text-transform:uppercase;color:rgba(8,11,20,.55);`
  const h = el('div', 'cap', frame)
  place(h, left, 24 * u, sx - left - 2 * u)
  h.style.fontSize = `${8.4 * u}px`
  h.innerHTML = `<div class="a">Capisco il business.</div><div class="b">Costruisco <span class="serif">tecnologia.</span></div>`
  const sub = el('p', '', frame, 'Siti, software su misura, AI e marketing: un solo interlocutore, dall’idea al sistema.')
  sub.style.cssText = `position:absolute;left:${left}px;top:${59 * u}px;width:${sx - left - 4 * u}px;font-size:${2.6 * u}px;line-height:1.35;color:rgba(8,11,20,.62);font-weight:500;`
  const url = el('p', 'mono', frame, 'marcovittorino.com · Calabria')
  url.style.cssText = `position:absolute;left:${left}px;bottom:${8 * u}px;font-size:${2.2 * u}px;letter-spacing:.12em;color:#2341F5;font-weight:500;`
  return { duration: 1, cues: [], seek: () => undefined }
}
