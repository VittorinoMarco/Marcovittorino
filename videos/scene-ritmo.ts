import gsap from 'gsap'
import { CELL_ASPECT, COLS, ROWS } from '../src/components/hero/portraitCells'
import { CHART_ANCHORS, RESULT_CARDS, STAGE_CHIPS, buildAtlas, drawMorph, getMorph, type Atlas } from '../src/components/hero/portraitMorph'
import { Counter, clamp01, el, fadeIn, it0, it1, place, track, type Cue, type Ctx, type Scene } from './common'
import { BPM, applyGlitch, bt, cutAt, flashAt, makeTicker, pulse, slamIn, type Glitch } from './kinetic'

/**
 * Video 4 · "A tempo"
 * La storia del ritratto in versione scura e veloce: ogni capitolo dura quattro battiti,
 * parole che battono sul ritmo, scatti e lampi a ogni passaggio.
 */

const RATIO = (ROWS * CELL_ASPECT) / COLS
const DURATION = 20
const STARTS = [3, 5, 7, 9, 11, 13] // inizio dei capitoli 1..6
const MOVE = 0.7
const REWIND: [number, number] = [15.0, 15.9]
const CHAPTERS = ['Persona', 'Dati', 'Sito', 'Software', 'App', 'AI', 'Risultati']

const WORDS = [
  { w: 'Numeri', k: 'che si leggono.' },
  { w: 'Siti', k: 'che portano richieste.' },
  { w: 'Software', k: 'che toglie ore.' },
  { w: 'App', k: 'pensate su di te.' },
  { w: 'AI', k: 'che risponde in chat.' },
  { w: 'Risultati', k: 'che si vedono.' },
]

const KPIS = [
  { label: 'Richieste', value: '+53%', sub: 'da 30 a 46 al mese', to: 53, fmt: (v: number) => `+${it0(v)}%` },
  { label: 'Fatturato dal sito', value: '€ 6.863', sub: 'al mese, oggi € 4.500', to: 6863, fmt: (v: number) => `€ ${it0(v)}` },
  { label: 'Tempo liberato', value: '4,2 h', sub: 'a settimana, 27 giorni l’anno', to: 4.2, fmt: (v: number) => `${it1(v)} h` },
]

const CHART_CHIPS = [
  { key: 'ore' as const, label: 'Meno ore perse' },
  { key: 'richieste' as const, label: 'Più richieste' },
  { key: 'fatturato' as const, label: 'Fatturato', tone: 'signal' as const },
]

/** I glifi del ritratto sono scuri: sul fondo scuro li ridisegno chiari. */
function recolor(atlas: Atlas, colors: string[]) {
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

export function sceneRitmo(frame: HTMLElement, c: Ctx): Scene {
  const { W, H, u, portrait } = c
  frame.classList.add('dk')
  const cues: Cue[] = []
  const tl = gsap.timeline({ paused: true })
  const glitches: Glitch[] = []
  const counters: Counter[] = []

  // ── geometria ───────────────────────────────────────────────────────────
  let sw: number, sx: number, sy: number, boxX: number, boxW: number
  if (portrait) {
    sw = 90 * u
    sx = 5 * u
    sy = 12 * u
    boxX = 6 * u
    boxW = 88 * u
  } else {
    sw = (H - 13 * u) / RATIO
    sx = W - sw - 6 * u
    sy = 8.2 * u
    boxX = 6.5 * u
    boxW = sx - boxX - 2 * u
  }
  const sh = sw * RATIO
  const introTop = portrait ? sy + sh + 3.2 * u : H * 0.5 - 24 * u
  const chapTop = portrait ? sy + sh + 4.5 * u : H * 0.5 - 15 * u
  const fsIntro = (portrait ? 9.4 : 11.4) * u
  const fsWord = (portrait ? 14 : 16.5) * u
  const fsKick = (portrait ? 7.4 : 8.2) * u

  // ── testata ─────────────────────────────────────────────────────────────
  const head = el('div', 'head', frame)
  place(head, 6 * u, 3.2 * u, W - 12 * u)
  head.style.fontSize = `${1.6 * u}px`
  head.innerHTML = `<span><b>Marco Vittorino</b> &nbsp;·&nbsp; Business × tecnologia</span><span class="step"></span>`
  const stepEl = head.querySelector('.step') as HTMLElement
  const prog = el('div', 'prog', frame)
  place(prog, 6 * u, 3.2 * u + 2.9 * u, W - 12 * u)
  const progFill = el('i', '', prog)

  // ── striscia che scorre in basso ────────────────────────────────────────
  const ticker = makeTicker(frame, 'Siti · Software · App · AI · Marketing', 0, portrait ? H - 14 * u : H - 5.4 * u, W, 1.7 * u, 9 * u, 'rgba(242,240,235,.34)')

  // ── riquadro delle particelle ──────────────────────────────────────────
  const stage = el('div', 'stage', frame)
  place(stage, sx, sy, sw, sh)
  const canvas = el('canvas', '', stage)
  canvas.width = Math.round(sw)
  canvas.height = Math.round(sh)
  canvas.style.width = `${sw}px`
  canvas.style.height = `${sh}px`
  canvas.style.filter = 'brightness(1.5) contrast(1.08)' // sul fondo scuro le particelle devono brillare
  const g = canvas.getContext('2d') as CanvasRenderingContext2D
  const atlas = buildAtlas(sh / ROWS, 1)
  recolor(atlas, ['#F2F0EB', '#7C90FF', '#FF6B3D'])
  getMorph()

  // ── lampo a ogni passaggio ──────────────────────────────────────────────
  const fx = el('div', 'fx', frame)
  fx.style.background = '#2341F5'
  gsap.set(fx, { autoAlpha: 0 })

  // ── apertura: quattro righe, una a ogni battito ─────────────────────────
  const intro = el('div', 'kn', frame)
  place(intro, boxX, introTop, boxW)
  intro.style.fontSize = `${fsIntro}px`
  const introLines: Array<{ html: string }> = [{ html: 'Capisco' }, { html: 'il business.' }, { html: 'Costruisco' }, { html: '<span class="serif">tecnologia.</span>' }]
  introLines.forEach((ln, i) => {
    const row = el('div', '', intro)
    const w = el('span', 'wd', row, ln.html)
    const t0 = bt(i)
    slamIn(tl, w, t0, { from: 1.28, dx: i % 2 ? 2 * u : -2 * u })
    cutAt(tl, w, STARTS[0])
    glitches.push({ node: w, t0 })
    cues.push({ t: t0, kind: 'slam' })
  })
  const intro2 = el('p', 'mono', frame, 'Consulente business e informatico · Calabria')
  intro2.style.cssText = `position:absolute;left:${boxX}px;top:${introTop + fsIntro * 4.25}px;font-size:${1.6 * u}px;letter-spacing:.16em;text-transform:uppercase;color:rgba(242,240,235,.55);`
  if (!portrait) fadeIn(tl, intro2, bt(4), 0.4, 8)
  else gsap.set(intro2, { autoAlpha: 0 })
  if (!portrait) cutAt(tl, intro2, STARTS[0])

  // ── capitoli: parola grande sul battito, poi la riga che la completa ───
  WORDS.forEach((cp, i) => {
    const s = STARTS[i]
    const next = i < 5 ? STARTS[i + 1] : REWIND[0]
    const box = el('div', 'kn', frame)
    place(box, boxX, chapTop, boxW)
    const w = el('div', 'wd', box, cp.w)
    w.style.fontSize = `${fsWord}px`
    w.style.display = 'block'
    const k = el('div', 'serif', box, cp.k)
    k.style.cssText = `display:block;font-size:${fsKick}px;margin-top:.14em;`
    slamIn(tl, w, s, { from: 1.34 })
    slamIn(tl, k, s + bt(1), { from: 1.1, dy: 1.2 * u, d: 0.28 })
    cutAt(tl, w, next)
    cutAt(tl, k, next)
    glitches.push({ node: w, t0: s })
    cues.push({ t: s, kind: 'slam' }, { t: s - 0.02, kind: 'whoosh', d: 0.8, v: i })
    flashAt(tl, fx, s, 0.2, 0.3)
  })

  // ── etichette sul riquadro ──────────────────────────────────────────────
  const chip = (label: string, x: number, y: number, tone?: 'signal') => {
    const n = el('div', `chip${tone ? ' signal' : ''}`, stage)
    n.innerHTML = `<span class="dot"></span>${label}`
    n.style.left = `${x * 100}%`
    n.style.top = `${y * 100}%`
    return n
  }
  const chipSet = (k: number, list: HTMLElement[]) => {
    const s = STARTS[k - 1]
    const next = k < 6 ? STARTS[k] : REWIND[0]
    list.forEach((n, i) => {
      const t0 = s + 1.0 + i * 0.25
      slamIn(tl, n, t0, { from: 1.35, d: 0.22 })
      cutAt(tl, n, next)
      cues.push({ t: t0, kind: 'pop', v: i + k })
    })
  }
  chipSet(1, CHART_CHIPS.map((cc) => chip(cc.label, CHART_ANCHORS[cc.key].x, CHART_ANCHORS[cc.key].y, cc.tone)))
  for (const k of [2, 3, 4, 5]) chipSet(k, STAGE_CHIPS[k].map((cc) => chip(cc.label, cc.x, cc.y, cc.tone)))

  // risultati: tre numeri dentro le schede
  RESULT_CARDS.forEach((card, i) => {
    const n = el('div', 'kpi', stage)
    n.style.top = `${card.top * 100}%`
    n.style.height = `${card.height * 100}%`
    n.innerHTML = `<span class="l">${KPIS[i].label}</span><span class="n">${KPIS[i].value}</span><span class="s">${KPIS[i].sub}</span>`
    const t0 = STARTS[5] + 1.0 + i * 0.25
    slamIn(tl, n, t0, { from: 1.12, d: 0.24 })
    cutAt(tl, n, REWIND[0])
    counters.push(new Counter(n.querySelector('.n') as HTMLElement, 0, KPIS[i].to, t0 + 0.05, 0.85, KPIS[i].fmt))
    cues.push({ t: t0, kind: 'count', d: 0.85, v: i })
  })
  const note = el('div', 'note', stage, 'Scenario realistico del simulatore · stima, non una promessa')
  note.style.top = '88%'
  fadeIn(tl, note, STARTS[5] + 1.8, 0.3, 6)
  cutAt(tl, note, REWIND[0])

  // ── finale ──────────────────────────────────────────────────────────────
  const outro = el('div', 'kn', frame)
  place(outro, boxX, portrait ? introTop : H * 0.5 - 17 * u, boxW)
  outro.style.fontSize = `${fsIntro * 1.02}px`
  const o1 = el('div', '', outro)
  const o1w = el('span', 'wd', o1, 'Business')
  const o2 = el('div', '', outro)
  const o2w = el('span', 'wd', o2, '× <span class="serif">tecnologia.</span>')
  slamIn(tl, o1w, 16.0, { from: 1.3 })
  slamIn(tl, o2w, 16.5, { from: 1.3 })
  glitches.push({ node: o1w, t0: 16.0 }, { node: o2w, t0: 16.5 })
  cues.push({ t: 16.0, kind: 'slam' }, { t: 16.5, kind: 'slam' })
  flashAt(tl, fx, 16.0, 0.16, 0.25)

  const role = el('p', 'mono', frame, 'Consulente business e informatico · Calabria')
  const endY = (portrait ? introTop : H * 0.5 - 17 * u) + fsIntro * 2.35
  role.style.cssText = `position:absolute;left:${boxX}px;top:${endY}px;font-size:${1.65 * u}px;letter-spacing:.16em;text-transform:uppercase;color:rgba(242,240,235,.55);`
  fadeIn(tl, role, 17.5, 0.4, 8)
  const cta = el('div', 'pill', frame, `<span>Parliamo del tuo progetto</span><span class="go">↗</span>`)
  cta.style.cssText = `position:absolute;left:${boxX}px;top:${endY + 4.2 * u}px;font-size:${2.5 * u}px;padding:.62em .7em .62em 1.4em;`
  slamIn(tl, cta, 18.0, { from: 1.18, d: 0.26 })
  const url = el('p', 'mono', frame, 'marcovittorino.com')
  url.style.cssText = `position:absolute;left:${boxX}px;top:${endY + 11.8 * u}px;font-size:${2.1 * u}px;letter-spacing:.12em;color:#8CA0FF;font-weight:500;`
  fadeIn(tl, url, 18.5, 0.4, 8)
  cues.push({ t: 18.0, kind: 'pop', v: 3 }, { t: 18.5, kind: 'chime', v: 1 })

  const sig = el('div', 'sig', stage, 'Marco Vittorino')
  sig.style.cssText = `position:absolute;left:50%;bottom:19%;transform:translateX(-50%) rotate(-3deg);font-size:7.4cqw;line-height:1;white-space:nowrap;`
  const und = el('div', '', sig)
  und.style.cssText = 'height:2px;background:#8CA0FF;margin:.12em auto 0;width:78%;border-radius:2px;transform-origin:left center;'
  slamIn(tl, sig, 16.8, { from: 1.1, d: 0.3 })
  tl.fromTo(und, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power2.out' }, 17.1)

  // ── movimento delle particelle ──────────────────────────────────────────
  const keys: Array<[number, number]> = [[0, 0]]
  STARTS.forEach((s, i) => keys.push([s, i], [s + MOVE, i + 1]))
  keys.push([REWIND[0], 6])
  const mAt = track(keys, 'power2.inOut')
  const rewind = track(
    [
      [REWIND[0], 6],
      [REWIND[1], 0],
    ],
    'power3.inOut'
  )
  const m = (t: number) => (t < REWIND[0] ? mAt(t) : rewind(t))
  const reveal = track(
    [
      [0, 0],
      [1.0, 1],
    ],
    'power2.out'
  )
  cues.push({ t: REWIND[0] - 0.9, kind: 'swell', d: 0.9 }, { t: REWIND[0] - 0.03, kind: 'whoosh', d: 0.95, v: 6 }, { t: REWIND[1], kind: 'thud' })
  const kicks = [...STARTS, REWIND[0]]

  tl.set({}, {}, DURATION)

  function seek(t: number) {
    tl.time(t, false)
    for (const ct of counters) ct.render(t)
    applyGlitch(glitches, t)
    ticker.render(t)

    // la scena "batte" sul tempo e trema un attimo a ogni passaggio
    let dx = 0
    for (const s of kicks) {
      const age = t - s
      if (age >= 0 && age < 0.24) dx += Math.sin(age * 150) * 0.7 * u * (1 - age / 0.24)
    }
    stage.style.transform = `translate(${dx.toFixed(2)}px,0) scale(${(1 + 0.014 * pulse(t)).toFixed(4)})`

    const mm = m(t)
    const idx = Math.max(0, Math.min(6, Math.round(mm)))
    stepEl.innerHTML = `<b>${String(idx + 1).padStart(2, '0')}</b> / ${CHAPTERS[idx]}`
    progFill.style.width = `${(clamp01(t / DURATION) * 100).toFixed(2)}%`

    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, sw, sh)
    const p = reveal(t)
    if (p <= 0) return
    g.save()
    if (p < 1) {
      g.beginPath()
      g.rect(0, 0, sw, sh * p)
      g.clip()
    }
    drawMorph(g, sw, sh, mm, atlas)
    g.restore()
    if (p < 1) {
      const y = sh * p
      const grad = g.createLinearGradient(0, y - 46, 0, y + 2)
      grad.addColorStop(0, 'rgba(124,144,255,0)')
      grad.addColorStop(1, 'rgba(124,144,255,0.4)')
      g.fillStyle = grad
      g.fillRect(0, y - 46, sw, 48)
      g.fillStyle = '#8CA0FF'
      g.fillRect(0, y, sw, 1.5)
    }
  }

  return { duration: DURATION, cues, seek, meta: { bpm: BPM } }
}
