import gsap from 'gsap'
import { Counter, Typer, el, fadeIn, fadeOut, it0, it1, place, type Cue, type Ctx, type Scene, type Seg } from './common'

/**
 * Video 2 · "Più richieste, meno ore"
 * Per chi ha un'attività: dal caos di fogli e messaggi a un sistema unico (sito, gestionale, app, AI)
 * fino ai numeri. Schede di prodotto in prospettiva, scrittura a macchina, contatori.
 */

const COBALT = '#2341F5'
const DURATION = 46.5

const CHAOS = ['Fogli Excel', 'Messaggi', 'Fatture a mano', 'Ordini su carta', 'Preventivi', 'Promemoria', 'Email', 'Magazzino?', 'Scadenze']
const CHAOS_P: Array<[number, number]> = [
  [0.2, 0.36], [0.64, 0.33], [0.36, 0.46], [0.72, 0.52], [0.22, 0.6], [0.52, 0.63], [0.76, 0.72], [0.3, 0.76], [0.56, 0.83],
]
const CHAOS_L: Array<[number, number]> = [
  [0.14, 0.36], [0.42, 0.31], [0.68, 0.38], [0.22, 0.56], [0.5, 0.53], [0.8, 0.6], [0.14, 0.76], [0.42, 0.74], [0.7, 0.81],
]

const SITE = `
  <div class="bar"><i></i><i></i><i></i><span class="url">tuosito.it</span></div>
  <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:2.4em;padding:2.4em 2.6em">
    <div>
      <div class="eyebrow" style="color:${COBALT}">Il tuo sito</div>
      <div style="font-weight:700;letter-spacing:-.045em;line-height:1;font-size:3em;margin:.5em 0 .6em">Più clienti,<br><span style="font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;color:${COBALT}">ogni giorno.</span></div>
      <div class="sk" style="height:.8em;width:90%;margin-bottom:.6em"></div><div class="sk" style="height:.8em;width:70%;margin-bottom:1.6em"></div>
      <span style="display:inline-block;background:${COBALT};color:#fff;font-weight:600;border-radius:99px;padding:.7em 1.5em;font-size:1.1em">Richiedi un preventivo</span>
    </div>
    <div style="border:1px solid rgba(8,11,20,.08);border-radius:1.2em;padding:1.4em 1.6em;display:flex;flex-direction:column;gap:.8em">
      <div style="display:flex;justify-content:space-between;align-items:center"><span class="eyebrow">Richieste / mese</span><span class="badge o">+53%</span></div>
      <svg viewBox="0 0 120 60" style="width:100%;height:11em"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COBALT}" stop-opacity=".22"/><stop offset="1" stop-color="${COBALT}" stop-opacity="0"/></linearGradient></defs>
        <path d="M2 50 C 22 46, 30 40, 48 36 S 84 22, 118 6 L118 60 L2 60Z" fill="url(#gs)"/>
        <path class="line" d="M2 50 C 22 46, 30 40, 48 36 S 84 22, 118 6" fill="none" stroke="${COBALT}" stroke-width="2.4" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <circle cx="118" cy="6" r="3" fill="#FF5A2C"/></svg>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.6em;padding:0 2.6em">
    ${[0, 1, 2].map(() => `<div style="border:1px solid rgba(8,11,20,.08);border-radius:1em;padding:1.1em"><div class="sk c" style="width:2.4em;height:2.4em;border-radius:.7em;margin-bottom:.9em"></div><div class="sk" style="height:.75em;width:80%;margin-bottom:.5em"></div><div class="sk" style="height:.75em;width:55%"></div></div>`).join('')}
  </div>`

const ROWS: Array<[string, string, string, string, string]> = [
  ['#1042', 'Bar Centrale', 'Spedito', 'b', '€ 480'],
  ['#1041', 'Studio Rossi', 'Consegnato', 'g', '€ 1.250'],
  ['#1040', 'Hotel Aurora', 'Confermato', 'o', '€ 3.190'],
  ['#1039', 'Pizzeria Sole', 'Consegnato', 'g', '€ 620'],
  ['#1038', 'Enoteca Nord', 'Bozza', '', '€ 940'],
]
const GEST = `
  <div class="bar"><i></i><i></i><i></i><span class="url">gestionale.tuaazienda.it</span></div>
  <div style="display:grid;grid-template-columns:9.5em 1fr;height:27.6em">
    <div style="border-right:1px solid rgba(8,11,20,.07);padding:1.6em 1.3em;display:flex;flex-direction:column;gap:1em">
      <div style="width:2.6em;height:2.6em;border-radius:.8em;background:${COBALT};margin-bottom:.6em"></div>
      ${['Ordini', 'Clienti', 'Magazzino', 'Fatture', 'Report'].map((x, i) => `<div style="display:flex;align-items:center;gap:.7em;font-weight:600;font-size:1em;color:${i === 0 ? COBALT : 'rgba(8,11,20,.5)'}"><i style="width:.9em;height:.9em;border-radius:.25em;background:currentColor;opacity:.6"></i>${x}</div>`).join('')}
    </div>
    <div style="padding:1.6em 1.8em;display:flex;flex-direction:column;gap:1.3em">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.2em">
        ${[['Ordini oggi', '12', COBALT], ['Da fatturare', '3', '#FF5A2C'], ['Magazzino', '94%', '#1a9d57']].map(([l, v, c]) => `<div style="border:1px solid rgba(8,11,20,.08);border-radius:1em;padding:1em 1.2em"><div class="eyebrow" style="font-size:.85em">${l}</div><div style="font-weight:700;letter-spacing:-.04em;font-size:2.5em;line-height:1.1;color:${c}">${v}</div></div>`).join('')}
      </div>
      <div style="border:1px solid rgba(8,11,20,.08);border-radius:1em;overflow:hidden">
        ${ROWS.map(([id, who, st, tone, amt], i) => `<div class="row" style="display:grid;grid-template-columns:4.6em 1fr 7.4em 5.4em;align-items:center;gap:1em;padding:.85em 1.2em;${i ? 'border-top:1px solid rgba(8,11,20,.06);' : ''}font-size:1.05em"><span class="mono" style="color:rgba(8,11,20,.45)">${id}</span><b style="font-weight:600">${who}</b><span class="badge ${tone}">${st}</span><b style="text-align:right;font-weight:600">${amt}</b></div>`).join('')}
      </div>
    </div>
  </div>`

const PHONE = `
  <div style="position:absolute;left:50%;top:1.6em;width:11em;height:3.2em;border-radius:99px;background:#0a0e1a;transform:translateX(-50%)"></div>
  <div style="padding:7em 3em 3em;display:flex;flex-direction:column;gap:2.4em;height:100%">
    <div><div class="eyebrow">Giovedì 12</div><div style="font-weight:700;letter-spacing:-.045em;font-size:3.4em;line-height:1;margin-top:.2em">Buongiorno</div></div>
    <div style="display:flex;align-items:center;gap:2.4em">
      <div class="ring" style="width:13em;height:13em;border-radius:50%;background:conic-gradient(${COBALT} 0turn,rgba(8,11,20,.07) 0turn);display:grid;place-items:center"><div style="width:10.4em;height:10.4em;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center"><div><div class="ringn" style="font-weight:700;font-size:3.2em;letter-spacing:-.05em;line-height:1">0%</div><div class="eyebrow" style="font-size:.85em">di oggi</div></div></div></div>
      <div style="display:flex;flex-direction:column;gap:1.3em;font-weight:600;font-size:1.25em"><span><i class="eyebrow" style="font-style:normal;display:block;font-size:.7em">Ordini</i>12</span><span><i class="eyebrow" style="font-style:normal;display:block;font-size:.7em">Incassi</i>€ 1.240</span></div>
    </div>
    ${[0, 1, 2, 3, 4].map((i) => `<div style="border:1px solid rgba(8,11,20,.08);border-radius:1.2em;padding:1.3em 1.5em;display:flex;align-items:center;gap:1.2em"><div class="sk ${i % 2 === 1 ? 's' : 'c'}" style="width:3.4em;height:3.4em;border-radius:1em"></div><div style="flex:1"><div class="sk" style="height:.9em;width:${70 - i * 12}%;margin-bottom:.6em"></div><div class="sk" style="height:.8em;width:46%"></div></div></div>`).join('')}
  </div>`

const CHAT = `
  <div style="display:flex;align-items:center;gap:1.1em;padding:1.5em 2em;border-bottom:1px solid rgba(8,11,20,.07)">
    <div style="width:2.8em;height:2.8em;border-radius:50%;background:linear-gradient(135deg,${COBALT},#7a8cff)"></div>
    <b style="font-weight:700;font-size:1.25em">Assistente</b>
    <span class="badge b" style="margin-left:auto">MCP · collegato al gestionale</span>
  </div>
  <div style="padding:2em 2.2em;display:flex;flex-direction:column;gap:1.4em;font-size:1.3em">
    <div class="u bubble" style="align-self:flex-end;max-width:78%;background:${COBALT};color:#fff;border-bottom-right-radius:.4em"></div>
    <div class="a bubble" style="align-self:flex-start;max-width:86%;background:rgba(8,11,20,.05);border-bottom-left-radius:.4em"></div>
    <div class="st" style="display:flex;gap:.9em;flex-wrap:wrap">
      ${[['€ 6.863', 'fatturato', 'b'], ['12', 'ordini nuovi', 'g'], ['3', 'fatture da inviare', 'o']].map(([v, l, t]) => `<span class="badge ${t}" style="font-size:.85em"><b>${v}</b>&nbsp;${l}</span>`).join('')}
    </div>
  </div>`

const KPIS = [
  { label: 'Richieste', value: '+53%', sub: 'da 30 a 46 al mese', to: 53, fmt: (v: number) => `+${it0(v)}%`, tone: COBALT },
  { label: 'Fatturato dal sito', value: '€ 6.863', sub: 'al mese, oggi € 4.500', to: 6863, fmt: (v: number) => `€ ${it0(v)}`, tone: '#FF5A2C' },
  { label: 'Tempo liberato', value: '4,2 h', sub: 'a settimana, 27 giorni l’anno', to: 4.2, fmt: (v: number) => `${it1(v)} h`, tone: COBALT },
]

export function sceneRisultati(frame: HTMLElement, c: Ctx): Scene {
  const { W, H, u, portrait } = c
  const cues: Cue[] = []
  const tl = gsap.timeline({ paused: true })
  const typers: Typer[] = []
  const counters: Counter[] = []
  const per = 0.042

  // fondale: due aloni lenti
  const glowA = el('div', 'glow', frame)
  glowA.style.cssText = `left:${W * 0.55}px;top:${H * 0.12}px;width:${58 * u}px;height:${58 * u}px;background:radial-gradient(circle,rgba(35,65,245,.45),transparent 70%)`
  const glowB = el('div', 'glow', frame)
  glowB.style.cssText = `left:${-8 * u}px;top:${H * 0.62}px;width:${52 * u}px;height:${52 * u}px;background:radial-gradient(circle,rgba(255,90,44,.38),transparent 70%)`

  const cx = W / 2
  const cy = H * (portrait ? 0.6 : 0.6)
  const scene3d = el('div', 'abs', frame)
  scene3d.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;perspective:${(portrait ? 150 : 135) * u}px;perspective-origin:50% 56%;`

  // ── didascalie centrate ─────────────────────────────────────────────────
  const capFs = (portrait ? 8.6 : 6.6) * u
  const capTop = portrait ? 12 * u : 6 * u
  const capW = portrait ? 90 * u : 120 * u
  function caption(a: Seg[], b: Seg[] | null, t: number, end: number, big = false) {
    const box = el('div', 'cap', frame)
    place(box, (W - capW) / 2, capTop, capW)
    box.style.fontSize = `${capFs * (big ? 1.12 : 1)}px`
    box.style.textAlign = 'center'
    const da = el('div', 'a', box)
    const na = a.reduce((s, x) => s + x.s.length, 0)
    typers.push(new Typer(da, a, t, na * per, cues))
    if (b) {
      const db = el('div', 'b', box)
      const nb = b.reduce((s, x) => s + x.s.length, 0)
      typers.push(new Typer(db, b, t + na * per + 0.15, nb * per, cues))
    }
    fadeIn(tl, box, t - 0.05, 0.01, 0)
    if (end < 90) fadeOut(tl, box, end, 0.4)
    return box
  }

  // 1 · Hai un'attività
  const eye = el('p', 'mono', frame, 'Per chi ha un’attività')
  eye.style.cssText = `position:absolute;left:0;right:0;top:${portrait ? 8 * u : 3.4 * u}px;text-align:center;font-size:${1.6 * u}px;letter-spacing:.22em;text-transform:uppercase;color:rgba(8,11,20,.5);`
  fadeIn(tl, eye, 0.2, 0.7, 8)
  fadeOut(tl, eye, 4.0, 0.4)
  const h1Top = portrait ? 46 * u : 30 * u
  const intro = caption([{ s: 'Hai un’attività.' }], [{ s: 'Poco tempo, ' }, { s: 'troppe cose.', cls: 'serif' }], 0.7, 4.1, true)
  intro.style.top = `${h1Top}px`

  // 2 · il caos
  caption([{ s: 'Fogli, messaggi, fatture,' }], [{ s: 'tutto ' }, { s: 'sparso.', cls: 'serif' }], 4.5, 9.4)
  const chaosFs = (portrait ? 2.4 : 2.0) * u
  const chaos = CHAOS.map((label, i) => {
    const [px, py] = (portrait ? CHAOS_P : CHAOS_L)[i]
    const holder = el('div', 'chaos', scene3d)
    holder.style.cssText = `left:${px * W}px;top:${py * H}px;font-size:${chaosFs}px;`
    gsap.set(holder, { xPercent: -50, yPercent: -50 })
    const inner = el('span', '', holder, `<i style="background:${i % 3 === 1 ? '#FF5A2C' : COBALT}"></i>${label}`)
    const t0 = 5.2 + i * 0.22
    tl.fromTo(holder, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, t0)
    cues.push({ t: t0, kind: 'pop', v: i })
    // 3 · si raccolgono al centro
    const sx = cx - px * W
    const sy = cy - py * H
    tl.to(holder, { x: sx, y: sy, scale: 0.12, autoAlpha: 0, duration: 0.75, ease: 'power3.in' }, 10.1 + i * 0.04)
    return { inner, i, seed: Math.random() * 6.28 }
  })
  caption([{ s: 'E se fosse tutto' }], [{ s: 'in un solo ' }, { s: 'sistema?', cls: 'serif' }], 9.0, 12.0)
  const ring = el('div', 'abs', scene3d)
  ring.style.cssText = `left:${cx - 7 * u}px;top:${cy - 7 * u}px;width:${14 * u}px;height:${14 * u}px;border-radius:50%;border:${0.35 * u}px solid ${COBALT};`
  gsap.set(ring, { autoAlpha: 0 })
  tl.fromTo(ring, { scale: 0.2, autoAlpha: 0.8 }, { scale: 5.5, autoAlpha: 0, duration: 1.1, ease: 'power2.out', immediateRender: false }, 10.8)
  cues.push({ t: 9.9, kind: 'swell', d: 1.0 }, { t: 10.85, kind: 'thud' })

  // ── schede in prospettiva ───────────────────────────────────────────────
  const cardW = (portrait ? 88 : 96) * u
  const em = cardW / 50
  function card(html: string, w: number, h: number, fsEm: number) {
    const n = el('div', 'm', scene3d, html)
    n.style.cssText += `;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;font-size:${fsEm}px;`
    gsap.set(n, { autoAlpha: 0, transformOrigin: '50% 50%' })
    return n
  }
  function enter(n: HTMLElement, t: number, from: 'r' | 'l' = 'r') {
    const s = from === 'r' ? 1 : -1
    tl.fromTo(
      n,
      { autoAlpha: 0, x: s * 14 * u, y: 10 * u, z: -260, rotationY: s * -26, rotationX: 12, scale: 0.9 },
      { autoAlpha: 1, x: 0, y: 0, z: 0, rotationY: s * -7, rotationX: 4, scale: 1, duration: 1.0, ease: 'power3.out' },
      t
    )
    cues.push({ t: t - 0.05, kind: 'whoosh', d: 1.0 })
  }
  function drift(n: HTMLElement, t0: number, t1: number, s = 1) {
    tl.to(n, { rotationY: s * -3, rotationX: 2, y: -1.2 * u, duration: t1 - t0, ease: 'sine.inOut' }, t0)
  }
  function leave(n: HTMLElement, t: number) {
    tl.to(n, { autoAlpha: 0, z: -320, y: -8 * u, scale: 0.84, duration: 0.7, ease: 'power2.in' }, t)
  }
  const pill = (txt: string, x: number, y: number, t: number, end: number, tone = '') => {
    const p = el('div', `float-pill ${tone}`, scene3d, `<span class="d"></span>${txt}`)
    p.style.cssText += `;left:${x}px;top:${y}px;font-size:${2.2 * u}px;`
    fadeIn(tl, p, t, 0.5, 14, 'back.out(1.6)')
    fadeOut(tl, p, end, 0.35)
    cues.push({ t, kind: 'pop', v: 4 })
    return p
  }

  // 4 · sito
  const siteH = em * 31
  const site = card(SITE, cardW, siteH, em)
  enter(site, 11.6)
  drift(site, 12.6, 15.9)
  const line = site.querySelector('.line') as SVGPathElement
  tl.to(line, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.out' }, 12.6)
  leave(site, 15.7)
  caption([{ s: 'Un sito che' }], [{ s: 'porta ' }, { s: 'richieste.', cls: 'serif' }], 12.0, 15.6)
  pill('+53% richieste', cx + cardW * 0.18, cy - siteH * 0.62, 13.9, 15.5, 'o')

  // 5 · gestionale
  const gest = card(GEST, cardW, em * 31, em)
  enter(gest, 15.9, 'l')
  drift(gest, 16.9, 20.1, -1)
  leave(gest, 19.9)
  caption([{ s: 'Un gestionale' }], [{ s: 'fatto ' }, { s: 'su misura.', cls: 'serif' }], 16.2, 19.8)
  pill('Ordine confermato', cx - cardW * 0.46, cy + em * 31 * 0.36, 18.3, 19.7)

  // 6 · app
  const phH = (portrait ? 98 : 74) * u
  const phEm = phH / 84
  const phone = card(PHONE, phEm * 41, phH, phEm)
  phone.style.border = `${phEm * 0.5}px solid #0a0e1a`
  phone.style.borderRadius = `${phEm * 5.4}px`
  enter(phone, 20.1)
  drift(phone, 21.1, 23.8)
  const ringEl = phone.querySelector('.ring') as HTMLElement
  const ringN = phone.querySelector('.ringn') as HTMLElement
  const ringTrack = { v: 0 }
  tl.to(ringTrack, { v: 0.78, duration: 1.6, ease: 'power3.out' }, 21.0)
  leave(phone, 23.6)
  caption([{ s: 'Un’app' }], [{ s: 'sempre ' }, { s: 'in tasca.', cls: 'serif' }], 20.4, 23.5)
  pill('Nuovo ordine · € 480', cx + phEm * 15, cy - phH * 0.3, 22.2, 23.5)

  // 7 · chat con l'AI
  const chatH = em * (portrait ? 31 : 29)
  const chat = card(CHAT, cardW, chatH, em)
  enter(chat, 23.8)
  drift(chat, 24.8, 33.0)
  leave(chat, 32.8)
  caption([{ s: 'E ci parli,' }], [{ s: 'come in ' }, { s: 'chat.', cls: 'serif' }], 24.2, 32.6)
  const ub = chat.querySelector('.u') as HTMLElement
  const ab = chat.querySelector('.a') as HTMLElement
  const st = chat.querySelector('.st') as HTMLElement
  const q = 'Quanto ho incassato questa settimana?'
  const ans = 'Dal sito sono arrivati € 6.863. Ci sono 12 ordini nuovi e 3 fatture da inviare.'
  tl.fromTo(ub, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 26.2)
  typers.push(new Typer(ub, [{ s: q }], 26.4, q.length * 0.036, cues))
  tl.fromTo(ab, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 28.0)
  typers.push(new Typer(ab, [{ s: ans }], 28.2, ans.length * 0.034, cues))
  tl.fromTo(st.children, { autoAlpha: 0, y: 10, scale: 0.8 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.8)', stagger: 0.22 }, 30.9)
  cues.push({ t: 30.9, kind: 'pop', v: 1 }, { t: 31.12, kind: 'pop', v: 2 }, { t: 31.34, kind: 'pop', v: 3 })
  pill('ChatGPT · Claude · MCP', cx - cardW * 0.1, cy - chatH * 0.66, 29.9, 32.5)

  // 8 · i numeri
  const kw = portrait ? 84 * u : 50 * u
  const kh = portrait ? 25 * u : 40 * u
  const gap = 3 * u
  KPIS.forEach((k, i) => {
    const holder = el('div', 'kcard', scene3d)
    const x = portrait ? cx - kw / 2 : cx - (kw * 3 + gap * 2) / 2 + i * (kw + gap)
    const y = portrait ? cy - (kh * 3 + gap * 2) / 2 + i * (kh + gap) + 1 * u : cy - kh / 2 + 3 * u
    holder.style.cssText += `;left:${x}px;top:${y}px;width:${kw}px;height:${kh}px;font-size:${portrait ? 2 * u : 1.75 * u}px;padding:${portrait ? 3 * u : 3.4 * u}px;`
    holder.innerHTML = `<div class="l">${k.label}</div>
      <div class="n" style="font-size:${portrait ? 11.5 * u : 9.2 * u}px;margin:${portrait ? 1 * u : 3 * u}px 0 ${portrait ? 0.4 * u : 1 * u}px;color:#080B14">${k.value}</div>
      <div class="s">${k.sub}</div>
      <svg viewBox="0 0 100 40" style="position:absolute;right:${portrait ? 3 * u : 3 * u}px;bottom:${portrait ? 3 * u : 3.4 * u}px;width:${portrait ? 30 * u : 28 * u}px;height:${portrait ? 12 * u : 11 * u}px;overflow:visible"><path class="sp" d="M0 36 C 18 34, 28 26, 46 22 S 78 10, 100 3" fill="none" stroke="${k.tone}" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle class="spd" cx="100" cy="3" r="3.6" fill="${k.tone}" opacity="0"/></svg>`
    gsap.set(holder, { autoAlpha: 0 })
    const t0 = 33.5 + i * 0.32
    tl.fromTo(holder, { autoAlpha: 0, y: 9 * u, z: -180, rotationX: 14 }, { autoAlpha: 1, y: 0, z: 0, rotationX: 0, duration: 0.85, ease: 'power3.out' }, t0)
    tl.to(holder.querySelector('.sp'), { strokeDashoffset: 0, duration: 1.4, ease: 'power2.out' }, t0 + 0.4)
    tl.to(holder.querySelector('.spd'), { opacity: 1, duration: 0.2 }, t0 + 1.7)
    tl.to(holder, { autoAlpha: 0, y: -6 * u, duration: 0.5, ease: 'power2.in' }, 38.6)
    counters.push(new Counter(holder.querySelector('.n') as HTMLElement, 0, k.to, t0 + 0.2, 1.6, k.fmt))
    cues.push({ t: t0 + 0.2, kind: 'count', d: 1.6, v: i }, { t: t0 + 0.95, kind: 'whoosh', d: 0.6, v: i })
  })
  cues.push({ t: 36.0, kind: 'chime', v: 0 })
  caption([{ s: 'Il risultato?' }], [{ s: 'Numeri che ' }, { s: 'si vedono.', cls: 'serif' }], 33.1, 38.6)
  const note = el('p', 'mono', frame, 'Scenario realistico del simulatore · stima, non una promessa')
  note.style.cssText = `position:absolute;left:0;right:0;bottom:${portrait ? 16 * u : 5 * u}px;text-align:center;font-size:${1.7 * u}px;letter-spacing:.12em;text-transform:uppercase;color:rgba(8,11,20,.45);`
  fadeIn(tl, note, 35.4, 0.5, 6)
  fadeOut(tl, note, 38.5, 0.3)

  // 9 · chiusura
  const endBox = caption([{ s: 'Quanto puoi' }], [{ s: 'risparmiare', cls: 'serif' }, { s: '?' }], 39.2, 99, true)
  endBox.style.top = `${portrait ? 42 * u : 22 * u}px`
  const ctaTop = portrait ? 76 * u : 53 * u
  const cta = el('div', 'pill', frame, `<span>Provalo sul sito</span><span class="go">↗</span>`)
  cta.style.cssText = `position:absolute;left:50%;top:${ctaTop}px;transform:translateX(-50%);font-size:${2.9 * u}px;padding:.62em .7em .62em 1.5em;white-space:nowrap;`
  fadeIn(tl, cta, 41.0, 0.6, 14)
  tl.set(cta, { xPercent: -50 }, 0)
  const url = el('p', 'mono', frame, 'marcovittorino.com')
  url.style.cssText = `position:absolute;left:0;right:0;top:${ctaTop + 9.4 * u}px;text-align:center;font-size:${2.3 * u}px;letter-spacing:.12em;color:${COBALT};font-weight:500;`
  fadeIn(tl, url, 41.6, 0.6, 10)
  const role = el('p', 'mono', frame, 'Marco Vittorino · Consulente business e informatico · Calabria')
  role.style.cssText = `position:absolute;left:0;right:0;top:${ctaTop + 14.2 * u}px;text-align:center;font-size:${1.55 * u}px;letter-spacing:.14em;text-transform:uppercase;color:rgba(8,11,20,.5);`
  fadeIn(tl, role, 42.2, 0.6, 8)
  cues.push({ t: 41.0, kind: 'pop', v: 3 }, { t: 41.7, kind: 'chime', v: 1 })

  cues.push({ t: 0.5, kind: 'swell', d: 1.6 })
  tl.set({}, {}, DURATION)

  function seek(t: number) {
    tl.time(t, false)
    for (const ty of typers) ty.render(t)
    for (const ct of counters) ct.render(t)
    // il caos non sta mai fermo
    for (const ch of chaos) {
      const a = t * 1.3 + ch.seed
      ch.inner.style.transform = `translate(${Math.sin(a) * 0.55 * u}px, ${Math.cos(a * 0.8) * 0.7 * u}px) rotate(${Math.sin(a * 0.7) * 3.2 + (ch.i % 2 ? 2 : -2)}deg)`
    }
    // anello di avanzamento dell'app
    const pr = ringTrack.v
    ringEl.style.background = `conic-gradient(${COBALT} ${pr}turn, rgba(8,11,20,.07) 0turn)`
    ringN.textContent = `${Math.round(pr * 100)}%`
    // aloni
    glowA.style.transform = `translate(${Math.sin(t * 0.25) * 4 * u}px, ${Math.cos(t * 0.21) * 3 * u}px)`
    glowB.style.transform = `translate(${Math.cos(t * 0.22) * 4 * u}px, ${Math.sin(t * 0.3) * 3 * u}px)`
  }

  return { duration: DURATION, cues, seek }
}
