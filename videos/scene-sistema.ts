import gsap from 'gsap'
import { CELL_ASPECT, COLS, ROWS } from '../src/components/hero/portraitCells'
import { CHART_ANCHORS, RESULT_CARDS, STAGE_CHIPS, buildAtlas, drawMorph, getMorph } from '../src/components/hero/portraitMorph'
import { Counter, Typer, clamp01, el, fadeIn, fadeOut, it0, it1, place, track, type Cue, type Ctx, type Scene, type Seg } from './common'

/**
 * Video 1 · "Il sistema"
 * La stessa storia della hero del sito, girata come un film: il ritratto fatto di codice
 * diventa grafico, sito, gestionale, app, chat con l'AI e risultati.
 */

const COBALT = '#2341F5'
const RATIO = (ROWS * CELL_ASPECT) / COLS

const CHAPTERS = ['Persona', 'Dati', 'Sito', 'Software', 'App', 'AI', 'Risultati']

// quando la scena passa da un capitolo all'altro: [inizio, fine] del passaggio
const MOVES: Array<[number, number]> = [
  [5.6, 7.3],
  [11.0, 12.7],
  [15.0, 16.7],
  [19.0, 20.7],
  [23.0, 24.7],
  [27.5, 29.2],
]
const REWIND: [number, number] = [33.0, 34.9]
const DURATION = 41

type Cap = { t: number; end: number; a: Seg[]; b: Seg[] }
const CAPS: Cap[] = [
  { t: 0.8, end: 5.4, a: [{ s: 'Capisco il business.' }], b: [{ s: 'Costruisco ' }, { s: 'tecnologia.', cls: 'serif' }] },
  { t: 5.9, end: 8.7, a: [{ s: 'Ecco cosa faccio' }], b: [{ s: 'ai tuoi ' }, { s: 'numeri.', cls: 'serif' }] },
  { t: 8.95, end: 10.85, a: [{ s: 'Il mio lavoro?' }], b: [{ s: 'Far salire ' }, { s: 'questa linea.', cls: 'serif' }] },
  { t: 11.25, end: 14.85, a: [{ s: 'Parte da un sito' }], b: [{ s: 'che ' }, { s: 'porta richieste.', cls: 'serif' }] },
  { t: 15.25, end: 18.85, a: [{ s: 'Poi il software su misura' }], b: [{ s: 'che ti ' }, { s: 'toglie ore.', cls: 'serif' }] },
  { t: 19.25, end: 22.85, a: [{ s: 'Se serve, anche un’app' }], b: [{ s: 'pensata ' }, { s: 'su di te.', cls: 'serif' }] },
  { t: 23.25, end: 27.3, a: [{ s: 'E ci parli, come in chat:' }], b: [{ s: 'ChatGPT e Claude ' }, { s: 'collegati a tutto.', cls: 'serif' }] },
  { t: 27.75, end: 32.7, a: [{ s: 'Il risultato?' }], b: [{ s: 'Numeri che ' }, { s: 'si vedono.', cls: 'serif' }] },
  { t: 35.4, end: 99, a: [{ s: 'Business e tecnologia' }], b: [{ s: 'nella stessa ' }, { s: 'stanza.', cls: 'serif' }] },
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

export function sceneSistema(frame: HTMLElement, c: Ctx): Scene {
  const { W, H, u, portrait } = c
  const cues: Cue[] = []
  const tl = gsap.timeline({ paused: true })

  // ── geometria ───────────────────────────────────────────────────────────
  let sw: number, sx: number, sy: number, capX: number, capY: number, capW: number
  const fs = (portrait ? 7.0 : 7.0) * u
  if (portrait) {
    sw = 90 * u
    sx = 5 * u
    sy = 13.5 * u
    capX = 6 * u
    capY = sy + sw * RATIO + 4 * u
    capW = 88 * u
  } else {
    sw = (H - 13 * u) / RATIO
    sx = W - sw - 6 * u
    sy = 8.2 * u
    capX = 6.5 * u
    capW = sx - capX - 3 * u
    capY = H * 0.3
  }
  const sh = sw * RATIO

  // ── testata ─────────────────────────────────────────────────────────────
  const head = el('div', 'head', frame)
  place(head, 6 * u, 3.2 * u, W - 12 * u)
  head.style.fontSize = `${1.6 * u}px`
  head.innerHTML = `<span><b>Marco Vittorino</b> &nbsp;·&nbsp; Business &amp; tecnologia</span><span class="step"></span>`
  const stepEl = head.querySelector('.step') as HTMLElement
  const prog = el('div', 'prog', frame)
  place(prog, 6 * u, 3.2 * u + 2.9 * u, W - 12 * u)
  const progFill = el('i', '', prog)
  fadeIn(tl, [head, prog], 0.2, 0.7, 0)

  // ── riquadro delle particelle ──────────────────────────────────────────
  const stage = el('div', 'stage', frame)
  place(stage, sx, sy, sw, sh)
  const canvas = el('canvas', '', stage)
  canvas.width = Math.round(sw)
  canvas.height = Math.round(sh)
  canvas.style.width = `${sw}px`
  canvas.style.height = `${sh}px`
  const g = canvas.getContext('2d') as CanvasRenderingContext2D
  const atlas = buildAtlas(sh / ROWS, 1)
  getMorph() // costruisce i capitoli una volta sola

  // etichette: compaiono quando la scena è composta, spariscono prima del passaggio successivo
  const arrive = [0, MOVES[0][1], MOVES[1][1], MOVES[2][1], MOVES[3][1], MOVES[4][1], MOVES[5][1]]
  const depart = [MOVES[0][0], MOVES[1][0], MOVES[2][0], MOVES[3][0], MOVES[4][0], MOVES[5][0], REWIND[0]]

  const chip = (label: string, x: number, y: number, tone?: 'signal') => {
    const n = el('div', `chip${tone ? ' signal' : ''}`, stage)
    n.innerHTML = `<span class="dot"></span>${label}`
    n.style.left = `${x * 100}%`
    n.style.top = `${y * 100}%`
    return n
  }
  const chipSet = (k: number, list: Array<{ n: HTMLElement }>) => {
    list.forEach((it, i) => {
      const t0 = arrive[k] + 0.35 + i * 0.22
      fadeIn(tl, it.n, t0, 0.45, 12)
      fadeOut(tl, it.n, depart[k] - 0.05, 0.3)
      cues.push({ t: t0, kind: 'pop', v: i })
    })
  }
  chipSet(1, CHART_CHIPS.map((cc) => ({ n: chip(cc.label, CHART_ANCHORS[cc.key].x, CHART_ANCHORS[cc.key].y, cc.tone) })))
  for (const k of [2, 3, 4, 5]) chipSet(k, STAGE_CHIPS[k].map((cc) => ({ n: chip(cc.label, cc.x, cc.y, cc.tone) })))

  // risultati: tre numeri dentro le schede disegnate dalle particelle
  const counters: Counter[] = []
  const kpiEls = RESULT_CARDS.map((card, i) => {
    const n = el('div', 'kpi', stage)
    n.style.top = `${card.top * 100}%`
    n.style.height = `${card.height * 100}%`
    n.innerHTML = `<span class="l">${KPIS[i].label}</span><span class="n">${KPIS[i].value}</span><span class="s">${KPIS[i].sub}</span>`
    const t0 = arrive[6] + 0.3 + i * 0.28
    fadeIn(tl, n, t0, 0.5, 12)
    fadeOut(tl, n, depart[6] - 0.05, 0.3)
    counters.push(new Counter(n.querySelector('.n') as HTMLElement, 0, KPIS[i].to, t0 + 0.1, 1.5, KPIS[i].fmt))
    cues.push({ t: t0 + 0.1, kind: 'count', d: 1.5, v: i })
    return n
  })
  void kpiEls
  const note = el('div', 'note', stage, 'Scenario realistico del simulatore · stima, non una promessa')
  note.style.top = '88%'
  fadeIn(tl, note, arrive[6] + 1.2, 0.5, 8)
  fadeOut(tl, note, depart[6] - 0.05, 0.3)

  // ── didascalie ──────────────────────────────────────────────────────────
  const typers: Typer[] = []
  const per = 0.042
  CAPS.forEach((cap, i) => {
    const box = el('div', 'cap', frame)
    place(box, capX, capY, capW)
    box.style.fontSize = `${fs}px`
    const a = el('div', 'a', box)
    const b = el('div', 'b', box)
    const na = cap.a.reduce((s, x) => s + x.s.length, 0)
    const nb = cap.b.reduce((s, x) => s + x.s.length, 0)
    const ta = new Typer(a, cap.a, cap.t, na * per, cues)
    const tb = new Typer(b, cap.b, cap.t + na * per + 0.15, nb * per, cues)
    typers.push(ta, tb)
    fadeIn(tl, box, cap.t - 0.05, 0.01, 0)
    if (cap.end < 90) fadeOut(tl, box, cap.end, 0.4)
    if (i === 0) {
      // sottotitolo della prima scena
      const sub = el('p', '', frame)
      sub.textContent = 'Consulente business e informatico in Calabria. Strategia, siti, software su misura e marketing: un solo interlocutore, dall’idea al sistema.'
      sub.style.cssText = `position:absolute;left:${capX}px;width:${capW * (portrait ? 0.96 : 0.82)}px;font-size:${(portrait ? 2.7 : 2.5) * u}px;line-height:1.38;color:rgba(8,11,20,0.62);font-weight:500;`
      const measure = () => (a.getBoundingClientRect().height + b.getBoundingClientRect().height)
      sub.style.top = `${capY + measure() + 2.2 * u}px`
      fadeIn(tl, sub, 3.4, 0.7, 14)
      fadeOut(tl, sub, 5.2, 0.4)
    }
  })

  // finale: firma, ruolo, invito all'azione
  const endY = capY + (portrait ? 20.5 * u : 17.5 * u)
  const role = el('p', 'mono', frame, 'Consulente business e informatico · Calabria')
  role.style.cssText = `position:absolute;left:${capX}px;top:${endY}px;font-size:${1.65 * u}px;letter-spacing:.16em;text-transform:uppercase;color:rgba(8,11,20,.55);`
  fadeIn(tl, role, 37.0, 0.6, 10)
  const cta = el('div', 'pill', frame, `<span>Parliamo del tuo progetto</span><span class="go">↗</span>`)
  cta.style.cssText = `position:absolute;left:${capX}px;top:${endY + 4.4 * u}px;font-size:${2.5 * u}px;padding:.62em .7em .62em 1.4em;`
  fadeIn(tl, cta, 37.5, 0.6, 14)
  const url = el('p', 'mono', frame, 'marcovittorino.com')
  url.style.cssText = `position:absolute;left:${capX}px;top:${endY + 12.2 * u}px;font-size:${2.1 * u}px;letter-spacing:.12em;color:${COBALT};font-weight:500;`
  fadeIn(tl, url, 38.0, 0.6, 10)
  cues.push({ t: 37.5, kind: 'pop', v: 3 }, { t: 38.0, kind: 'chime', v: 1 })

  // firma a mano sul ritratto (come nella hero)
  const sig = el('div', 'sig', stage, 'Marco Vittorino')
  sig.style.cssText = `position:absolute;left:50%;bottom:19%;transform:translateX(-50%) rotate(-3deg);font-size:7.4cqw;line-height:1;white-space:nowrap;`
  const und = el('div', '', sig)
  und.style.cssText = 'height:2px;background:#2341F5;margin:.12em auto 0;width:78%;border-radius:2px;transform-origin:left center;'
  fadeIn(tl, sig, 36.1, 0.5, 6)
  tl.fromTo(und, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.out' }, 36.4)

  // ── cursore di lavoro: chiude la scena, rimette il ritratto ─────────────
  const keys: Array<[number, number]> = [[0, 0]]
  MOVES.forEach(([a, b], i) => {
    keys.push([a, i], [b, i + 1])
  })
  keys.push([REWIND[0], 6])
  const mAt = track(keys, 'power1.inOut')
  const rewind = track(
    [
      [REWIND[0], 6],
      [REWIND[1], 0],
    ],
    'power3.inOut'
  )
  const m = (t: number) => (t < REWIND[0] ? mAt(t) : rewind(t))

  MOVES.forEach(([a], i) => cues.push({ t: a - 0.05, kind: 'whoosh', d: 1.2, v: i }))
  cues.push({ t: REWIND[0] - 0.4, kind: 'swell', d: 1.6 }, { t: REWIND[1] - 0.1, kind: 'thud' })
  cues.push({ t: 0.4, kind: 'swell', d: 2.0 })

  const reveal = track(
    [
      [0.35, 0],
      [2.55, 1],
    ],
    'power2.inOut'
  )

  tl.set({}, {}, DURATION)

  function seek(t: number) {
    tl.time(t, false)
    for (const ty of typers) ty.render(t)
    for (const ct of counters) ct.render(t)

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
      grad.addColorStop(0, 'rgba(35,65,245,0)')
      grad.addColorStop(1, 'rgba(35,65,245,0.35)')
      g.fillStyle = grad
      g.fillRect(0, y - 46, sw, 48)
      g.fillStyle = COBALT
      g.fillRect(0, y, sw, 1.5)
    }
  }

  return { duration: DURATION, cues, seek }
}
