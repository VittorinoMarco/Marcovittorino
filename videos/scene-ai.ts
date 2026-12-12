import gsap from 'gsap'
import { Counter, Typer, clamp01, el, fadeIn, it0, place, type Cue, type Ctx, type Scene } from './common'
import { BPM, applyGlitch, bt, cutAt, flashAt, makeTicker, pulse, slamIn, type Glitch } from './kinetic'

/**
 * Video 6 · "Chiedilo all'AI"
 * Una finestra di comandi dove si fanno domande ai propri dati e si ottengono risposte,
 * a ritmo serrato. Tutti i numeri sono di esempio (lo dichiara una nota in sovraimpressione).
 */

const DURATION = 18
const END = 14.0
const COBALT = '#2341F5'

type Prompt = { q: string; t: number; dur: number; ans: number }
const PROMPTS: Prompt[] = [
  { q: 'Quanto ho incassato oggi?', t: 2.0, dur: 0.95, ans: 3.5 },
  { q: 'Chi non ha ancora pagato?', t: 5.0, dur: 0.95, ans: 6.5 },
  { q: 'Manda il preventivo a Rossi', t: 8.0, dur: 1.0, ans: 9.5 },
  { q: 'Quante richieste dal sito questa settimana?', t: 11.0, dur: 1.35, ans: 12.5 },
]

const UNPAID = [
  { n: 'Bar Centrale', v: '€ 480' },
  { n: 'Studio Rossi', v: '€ 1.250' },
  { n: 'Hotel Aurora', v: '€ 1.140' },
]
const CHECKS = ['Preventivo creato', 'PDF allegato', 'Email inviata']
const CONNECT = ['Fatture', 'Ordini', 'Clienti', 'Magazzino', 'Calendario']

const spark = (w: string, h: string, d: string, tone: string, cls: string) =>
  `<svg viewBox="0 0 100 40" style="width:${w};height:${h};overflow:visible"><path class="${cls}" d="${d}" fill="none" stroke="${tone}" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`

export function sceneAi(frame: HTMLElement, c: Ctx): Scene {
  const { W, H, u, portrait } = c
  const k = portrait ? 1.28 : 1.2
  const S = (v: number) => v * u * k
  const cues: Cue[] = []
  const tl = gsap.timeline({ paused: true })
  const glitches: Glitch[] = []
  const counters: Counter[] = []
  const typers: Typer[] = []
  
  // ── sfondo ──────────────────────────────────────────────────────────────
  const glowA = el('div', 'glow', frame)
  glowA.style.cssText = `left:${W * 0.5}px;top:${H * 0.1}px;width:${60 * u}px;height:${60 * u}px;background:radial-gradient(circle,rgba(35,65,245,.42),transparent 70%)`
  const glowB = el('div', 'glow', frame)
  glowB.style.cssText = `left:${-8 * u}px;top:${H * 0.62}px;width:${52 * u}px;height:${52 * u}px;background:radial-gradient(circle,rgba(255,90,44,.34),transparent 70%)`

  const head = el('div', 'head', frame)
  place(head, 6 * u, 3.2 * u, W - 12 * u)
  head.style.fontSize = `${1.6 * u}px`
  head.innerHTML = `<span><b>Marco Vittorino</b> &nbsp;·&nbsp; AI collegata al tuo lavoro</span>`
  const prog = el('div', 'prog', frame)
  place(prog, 6 * u, 3.2 * u + 2.9 * u, W - 12 * u)
  const progFill = el('i', '', prog)

  const fx = el('div', 'fx', frame)
  fx.style.background = COBALT
  fx.style.zIndex = '50'

  // ── titolo fisso ────────────────────────────────────────────────────────
  const fsT = (portrait ? 13.4 : 11.6) * u
  const titleTop = portrait ? 9.6 * u : H * 0.5 - fsT * 1.0
  const title = el('div', 'kn', frame)
  place(title, 6.5 * u, titleTop, portrait ? 88 * u : 100 * u)
  title.style.fontSize = `${fsT}px`
  title.style.transformOrigin = '0 50%'
  const t1 = el('div', '', title)
  const t1w = el('span', 'wd', t1, 'Chiedilo')
  const t2 = el('div', '', title)
  const t2w = el('span', 'wd', t2, `<span class="serif">all’AI.</span>`)
  slamIn(tl, t1w, 0, { from: 1.3, dx: -2 * u })
  slamIn(tl, t2w, bt(1), { from: 1.3, dx: 2 * u })
  cutAt(tl, title, END)
  glitches.push({ node: t1w, t0: 0 }, { node: t2w, t0: bt(1) })
  cues.push({ t: 0, kind: 'slam' }, { t: bt(1), kind: 'slam' })

  const sub = el('p', 'mono', frame, 'Risposte dai tuoi dati, in chat')
  sub.style.cssText = `position:absolute;left:${6.5 * u}px;top:${titleTop + fsT * 2.2}px;font-size:${1.7 * u}px;letter-spacing:.18em;text-transform:uppercase;color:rgba(8,11,20,.55);`
  fadeIn(tl, sub, bt(2), 0.4, 8)
  cutAt(tl, sub, END)

  // ── finestra dei comandi ────────────────────────────────────────────────
  const winW = portrait ? 88 * u : 78 * u
  const winH = portrait ? 80 * u : 66 * u
  const winX = portrait ? 6 * u : W - 6.5 * u - winW
  const winY = portrait ? 38 * u : H * 0.5 - winH / 2
  const pad = S(2.6)
  const topH = S(4.6)
  const win = el('div', 'pal', frame)
  place(win, winX, winY, winW, winH)
  win.style.borderRadius = `${S(1.8)}px`
  win.style.fontSize = `${S(2.1)}px`
  win.innerHTML = `<div class="top" style="height:${topH}px"><i></i><i></i><i></i><span style="margin-left:.7em">Assistente · i tuoi dati</span><span class="ok">online</span></div>`
  slamIn(tl, win, bt(2), { from: 1.07, dy: 4 * u, d: 0.28 })
  cutAt(tl, win, END)
  cues.push({ t: bt(2), kind: 'whoosh', d: 0.6, v: 1 })

  const note = el('p', 'mono', frame, 'Esempio dimostrativo · dati di fantasia')
  note.style.cssText = `position:absolute;left:${winX}px;top:${winY + winH + 2.2 * u}px;width:${winW}px;text-align:right;font-size:${1.5 * u}px;letter-spacing:.16em;text-transform:uppercase;color:rgba(8,11,20,.45);`
  fadeIn(tl, note, bt(3), 0.3, 6)
  cutAt(tl, note, END)

  const qTop = topH + S(2.6)
  const qH = S(8.2)
  const ansTop = qTop + qH + S(2.2)
  const divider = el('div', '', win)
  divider.style.cssText = `position:absolute;left:${pad}px;right:${pad}px;top:${qTop + qH + S(0.6)}px;height:1px;background:rgba(242,240,235,.09)`

  const thinkers: Array<{ n: HTMLElement; a: number; b: number }> = []
  const mkAns = (i: number) => {
    const a = el('div', 'ans', win)
    a.style.cssText += `;left:${pad}px;right:${pad}px;top:${ansTop}px;`
    gsap.set(a, { autoAlpha: 0 })
    const next = i < PROMPTS.length - 1 ? PROMPTS[i + 1].t : END
    cutAt(tl, a, next)
    return { a, next }
  }

  PROMPTS.forEach((p, i) => {
    const next = i < PROMPTS.length - 1 ? PROMPTS[i + 1].t : END

    // domanda
    const q = el('div', 'q', win)
    q.style.cssText += `;position:absolute;left:${pad}px;right:${pad}px;top:${qTop}px;height:${qH}px;font-size:${S(3.15)}px;`
    q.innerHTML = '<span class="pr">›</span>'
    const tx = el('span', '', q)
    gsap.set(q, { autoAlpha: 0 })
    tl.set(q, { autoAlpha: 1 }, p.t - 0.01)
    cutAt(tl, q, next)
    typers.push(new Typer(tx, [{ s: p.q }], p.t, p.dur, cues, 0.8))

    // indicatore "sta pensando" tra la domanda e la risposta
    const th = el('div', '', win)
    th.style.cssText = `position:absolute;left:${pad}px;top:${ansTop + S(0.6)}px;display:flex;gap:${S(1)}px;opacity:0;`
    for (let d = 0; d < 3; d++) {
      const dot = el('i', '', th)
      dot.style.cssText = `width:${S(1.5)}px;height:${S(1.5)}px;border-radius:50%;background:#8ca0ff;display:block;`
    }
    thinkers.push({ n: th, a: p.t + p.dur + 0.1, b: p.ans })

    // risposta
    const { a } = mkAns(i)
    const lbl = (t: string) => `<div class="lbl">${t}</div>`

    if (i === 0) {
      a.innerHTML = `
        ${lbl('Incassato oggi')}
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:${S(2)}px;margin-top:${S(1.2)}px">
          <div><div class="big" data-n style="font-size:${S(13.5)}px">€ 0</div>
          <div style="margin-top:${S(1.4)}px;font-weight:600;font-size:${S(2.7)}px;color:rgba(242,240,235,.72)">7 ordini · <span style="color:#6fe3a3">+12% su ieri</span></div></div>
          ${spark(`${S(15)}px`, `${S(8)}px`, 'M0 34 C 16 33, 22 24, 38 24 S 66 28, 80 12 S 94 6, 100 3', '#8ca0ff', 'sp1')}
        </div>`
      slamIn(tl, a, p.ans, { from: 1.08, d: 0.24 })
      counters.push(new Counter(a.querySelector('[data-n]') as HTMLElement, 0, 1240, p.ans + 0.05, 0.8, (v) => `€ ${it0(v)}`))
      cues.push({ t: p.ans, kind: 'pop', v: 1 }, { t: p.ans + 0.05, kind: 'count', d: 0.8, v: 0 })
      const path = a.querySelector('.sp1') as SVGPathElement
      tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out', immediateRender: false }, p.ans + 0.1)
    }

    if (i === 1) {
      a.innerHTML = `
        ${lbl('Da incassare')}
        <div style="display:flex;flex-direction:column;gap:${S(1.1)}px;margin-top:${S(1.2)}px;font-size:${S(2.7)}px">
          ${UNPAID.map((r) => `<div class="row" style="padding:${S(1)}px ${S(1.5)}px"><span>${r.n}</span><span class="v">${r.v}</span></div>`).join('')}
        </div>
        <div style="margin-top:${S(2.2)}px;display:flex;align-items:baseline;gap:${S(1.4)}px">
          <span class="big" data-n style="font-size:${S(7.4)}px">€ 0</span>
          <span style="font-weight:600;font-size:${S(2.6)}px;color:rgba(242,240,235,.7)">da incassare</span>
        </div>`
      const rows = Array.from(a.querySelectorAll('.row')) as HTMLElement[]
      tl.fromTo(a, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, p.ans)
      rows.forEach((r, j) => {
        slamIn(tl, r, p.ans + bt(j) * 0.7, { from: 1.05, dx: S(2.2), d: 0.22 })
        cues.push({ t: p.ans + bt(j) * 0.7, kind: 'pop', v: j + 2 })
      })
      const tot = a.querySelector('[data-n]') as HTMLElement
      slamIn(tl, tot.parentElement as HTMLElement, p.ans + 1.1, { from: 1.1, d: 0.26 })
      counters.push(new Counter(tot, 0, 2870, p.ans + 1.15, 0.7, (v) => `€ ${it0(v)}`))
      cues.push({ t: p.ans + 1.1, kind: 'count', d: 0.7, v: 1 })
    }

    if (i === 2) {
      a.innerHTML = `
        ${lbl('Preventivo · Studio Rossi')}
        <div style="display:flex;flex-direction:column;gap:${S(1.7)}px;margin-top:${S(2)}px;font-size:${S(3.2)}px">
          ${CHECKS.map((t) => `<div class="chk"><b>✓</b><span>${t}</span></div>`).join('')}
        </div>
        <div class="row" style="margin-top:${S(2.6)}px;padding:${S(1.1)}px ${S(1.6)}px;font-size:${S(2.5)}px"><span>Preventivo n. 2026-041</span><span class="v">€ 3.200</span></div>`
      tl.fromTo(a, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, p.ans)
      const items = Array.from(a.querySelectorAll('.chk')) as HTMLElement[]
      items.forEach((n, j) => {
        slamIn(tl, n, p.ans + bt(j), { from: 1.08, dx: S(2.4), d: 0.22 })
        cues.push({ t: p.ans + bt(j), kind: j === items.length - 1 ? 'chime' : 'pop', v: j + 1 })
      })
      const rowEl = a.querySelector('.row') as HTMLElement
      slamIn(tl, rowEl, p.ans + bt(3), { from: 1.05, d: 0.22 })
    }

    if (i === 3) {
      a.innerHTML = `
        ${lbl('Richieste dal sito · questa settimana')}
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:${S(2)}px;margin-top:${S(0.6)}px">
          <div class="big" data-n style="font-size:${S(17)}px;color:#8ca0ff">+0%</div>
          <div style="text-align:right;font-weight:600;font-size:${S(2.7)}px;line-height:1.25;padding-bottom:${S(1.6)}px;color:rgba(242,240,235,.74)"><b style="color:var(--paper);font-size:1.35em;letter-spacing:-.02em">46</b> richieste<br><span style="color:rgba(242,240,235,.5);font-size:.9em">30 la settimana scorsa</span></div>
        </div>
        <div style="margin-top:${S(1.2)}px">${spark('100%', `${S(9)}px`, 'M0 36 C 12 34, 20 30, 32 28 S 52 22, 64 17 S 86 9, 100 3', '#ff8a63', 'sp4')}</div>`
      slamIn(tl, a, p.ans, { from: 1.08, d: 0.24 })
      counters.push(new Counter(a.querySelector('[data-n]') as HTMLElement, 0, 53, p.ans + 0.05, 0.8, (v) => `+${it0(v)}%`))
      cues.push({ t: p.ans, kind: 'pop', v: 2 }, { t: p.ans + 0.05, kind: 'count', d: 0.8, v: 2 })
      const path = a.querySelector('.sp4') as SVGPathElement
      tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', immediateRender: false }, p.ans + 0.15)
    }
  })

  // ── finale ──────────────────────────────────────────────────────────────
  flashAt(tl, fx, END, 0.22, 0.3)
  const fsE = (portrait ? 10 : 11.2) * u
  const endTop = portrait ? H * 0.31 : H * 0.5 - fsE * 2.3
  const endBox = el('div', 'kn', frame)
  place(endBox, 0, endTop, W)
  endBox.style.fontSize = `${fsE}px`
  endBox.style.textAlign = 'center'
  const e1 = el('div', '', endBox)
  const e1w = el('span', 'wd', e1, 'ChatGPT e Claude')
  const e2 = el('div', '', endBox)
  const e2w = el('span', 'wd', e2, '<span class="serif">collegati a tutto.</span>')
  slamIn(tl, e1w, END, { from: 1.3, dx: -2 * u })
  slamIn(tl, e2w, END + bt(1), { from: 1.3, dx: 2 * u })
  glitches.push({ node: e1w, t0: END }, { node: e2w, t0: END + bt(1) })
  cues.push({ t: END, kind: 'slam' }, { t: END + bt(1), kind: 'slam' })

  const centered = (top: number) => {
    const n = el('div', 'abs', frame)
    n.style.cssText = `left:0;top:${top}px;width:${W}px;display:flex;justify-content:center;gap:${1.2 * u}px;flex-wrap:wrap;padding:0 ${6 * u}px;box-sizing:border-box;`
    return n
  }
  const chipRow = centered(endTop + fsE * 2.55)
  CONNECT.forEach((n, i) => {
    const ch = el('span', 'chip', chipRow, `<span class="dot"></span>${n}`)
    ch.style.cssText = `position:relative;font-size:${(portrait ? 2.0 : 1.7) * u}px;padding:.55em 1.1em;`
    slamIn(tl, ch, END + bt(2) + i * 0.12, { from: 1.3, d: 0.2 })
    cues.push({ t: END + bt(2) + i * 0.12, kind: 'pop', v: i })
  })
  const endY = endTop + fsE * 2.55 + (portrait ? 14 : 9.5) * u
  const ctaRow = centered(endY)
  const cta = el('div', 'pill', ctaRow, `<span>Parliamo del tuo progetto</span><span class="go">↗</span>`)
  cta.style.cssText = `font-size:${2.7 * u}px;padding:.62em .7em .62em 1.4em;`
  slamIn(tl, cta, END + bt(5), { from: 1.18, d: 0.26 })
  const urlRow = centered(endY + 9.6 * u)
  const url = el('p', 'mono', urlRow, 'marcovittorino.com')
  url.style.cssText = `font-size:${2.3 * u}px;letter-spacing:.12em;color:${COBALT};font-weight:500;`
  fadeIn(tl, url, END + bt(6), 0.3, 8)
  const roleRow = centered(endY + 14 * u)
  const role = el('p', 'mono', roleRow, 'Consulente business e informatico · Calabria')
  role.style.cssText = `font-size:${1.6 * u}px;letter-spacing:.16em;text-transform:uppercase;color:rgba(8,11,20,.55);`
  fadeIn(tl, role, END + bt(7), 0.3, 8)
  cues.push({ t: END + bt(5), kind: 'pop', v: 3 }, { t: END + bt(6), kind: 'chime', v: 1 })

  const ticker = makeTicker(frame, 'Fatture · Ordini · Clienti · Magazzino · Calendario', 0, portrait ? H - 14 * u : H - 5.2 * u, W, 1.7 * u, 9 * u, 'rgba(8,11,20,.3)')

  tl.set({}, {}, DURATION)

  function seek(t: number) {
    tl.time(t, false)
    for (const ct of counters) ct.render(t)
    for (const ty of typers) ty.render(t)
    for (const th of thinkers) {
      const on = t >= th.a && t < th.b
      th.n.style.opacity = on ? '1' : '0'
      if (on) Array.from(th.n.children).forEach((d, j) => ((d as HTMLElement).style.opacity = (0.28 + 0.72 * Math.max(0, Math.sin((t - th.a) * 9 - j * 0.9))).toFixed(2)))
    }
    applyGlitch(glitches, t)
    ticker.render(t)
    title.style.transform = `scale(${(1 + 0.018 * pulse(t)).toFixed(4)})`
    glowA.style.transform = `translate(${Math.sin(t * 0.5) * 4 * u}px, ${Math.cos(t * 0.4) * 3 * u}px)`
    glowB.style.transform = `translate(${Math.cos(t * 0.45) * 4 * u}px, ${Math.sin(t * 0.55) * 3 * u}px)`
    progFill.style.width = `${(clamp01(t / DURATION) * 100).toFixed(2)}%`
  }

  return { duration: DURATION, cues, seek, meta: { bpm: BPM } }
}
