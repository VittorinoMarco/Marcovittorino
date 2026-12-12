import gsap from 'gsap'
import { projects, type Project } from '../src/data/projects'
import { Counter, el, fadeIn, it0, place, type Cue, type Ctx, type Scene } from './common'
import { BPM, applyGlitch, bt, cutAt, flashAt, makeTicker, pulse, slamIn, type Glitch } from './kinetic'

/**
 * Video 5 · "Lavori a raffica"
 * Un sito a ogni battito, poi un muro di siti inclinato che scorre, poi il tuffo.
 * Usa solo anteprime pubbliche: niente progetti con dominio non ancora collegato.
 */

const DURATION = 16
const STAT_SITES = 150
const MONTAGE = 2.0 // primo sito
const WALL: [number, number] = [6.0, 12.0]
const END = 12.0
const PREFERRED = ['spiritoalchemico', 'lumenmaris', 'lidazzurro', 'figlibottarga', 'puroburger', 'dimoradelleacque', 'veraitalia', 'fiovit']
const BEAT_HOLD = 0.3
const TAGS = ['Siti.', 'Software.', 'App.', 'AI.', 'Marketing.']

export async function sceneRaffica(frame: HTMLElement, c: Ctx): Promise<Scene> {
  const { W, H, u, portrait } = c
  frame.classList.add('bl')
  const cues: Cue[] = []
  const tl = gsap.timeline({ paused: true })
  const glitches: Glitch[] = []

  const list = projects.filter((p) => p.image && !p.soon)
  const pick: Project[] = []
  for (const id of PREFERRED) {
    const p = list.find((x) => x.id === id)
    if (p) pick.push(p)
  }
  for (const p of list) if (pick.length < 8 && !pick.includes(p)) pick.push(p)
  const first = pick.slice(0, 8)

  // anteprime pronte prima di registrare
  await Promise.all(
    list.map(
      (p) =>
        new Promise<void>((res) => {
          const im = new Image()
          im.onload = () => res()
          im.onerror = () => res()
          im.src = p.image as string
        })
    )
  )

  const root = el('div', 'abs', frame)
  root.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;transform-origin:50% 50%;`

  const head = el('div', 'head', root)
  place(head, 6 * u, 3.2 * u, W - 12 * u)
  head.style.fontSize = `${1.6 * u}px`
  head.style.color = 'rgba(255,255,255,.72)'
  head.innerHTML = `<span><b style="color:#fff">Marco Vittorino</b> &nbsp;·&nbsp; Lavori scelti</span>`

  const fx = el('div', 'fx', root)
  fx.style.background = '#F2F0EB'
  fx.style.zIndex = '50'

  // ── 0–2 s: il numero ────────────────────────────────────────────────────
  const numFs = (portrait ? 41 : 44) * u
  const big = el('div', 'kn', root)
  place(big, 0, portrait ? H * 0.3 : H * 0.5 - 27 * u, W)
  big.style.textAlign = 'center'
  big.style.fontSize = `${numFs}px`
  const bigW = el('span', 'wd', big, '0+')
  slamIn(tl, bigW, 0, { from: 1.2, d: 0.25 })
  cutAt(tl, big, MONTAGE)
  const counter = new Counter(bigW, 0, STAT_SITES, 0.05, 1.3, (v) => `${it0(v)}+`)
  glitches.push({ node: bigW, t0: 0, em: 0.02 })
  cues.push({ t: 0, kind: 'slam' }, { t: 0.05, kind: 'count', d: 1.3, v: 1 })
  const lab = el('div', 'serif', root, 'siti realizzati')
  lab.style.cssText = `position:absolute;left:0;width:${W}px;text-align:center;top:${portrait ? H * 0.3 + numFs * 1.0 : H * 0.5 - 27 * u + numFs * 1.0}px;font-size:${(portrait ? 9 : 8.6) * u}px;color:#dfe5ff;`
  slamIn(tl, lab, bt(1), { from: 1.15, d: 0.24 })
  cutAt(tl, lab, MONTAGE)
  cues.push({ t: bt(1), kind: 'pop', v: 2 })
  const sub = el('p', 'mono', root, 'Siti, software, app e AI')
  sub.style.cssText = `position:absolute;left:0;width:${W}px;text-align:center;top:${portrait ? H * 0.3 + numFs * 1.0 + 12 * u : H * 0.5 - 27 * u + numFs * 1.0 + 12 * u}px;font-size:${1.8 * u}px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.7);`
  fadeIn(tl, sub, bt(2), 0.3, 6)
  cutAt(tl, sub, MONTAGE)

  // ── 2–6 s: un sito a ogni battito ───────────────────────────────────────
  const cw = (portrait ? 90 : 112) * u
  const ch = cw * (portrait ? 1.0 : 0.625)
  const cx = W / 2
  const cy = portrait ? H * 0.4 : H * 0.435
  first.forEach((p, k) => {
    const t0 = MONTAGE + bt(k)
    const t1 = k < first.length - 1 ? MONTAGE + bt(k + 1) : WALL[0]
    const dir = k % 2 ? 1 : -1

    const card = el('div', 'm', root)
    card.style.cssText += `;left:${cx - cw / 2}px;top:${cy - ch / 2}px;width:${cw}px;height:${ch}px;border-radius:${1.3 * u}px;font-size:${cw / 50}px;`
    card.innerHTML = `<div style="position:absolute;inset:0;background:url('${p.image}') top center / 100% auto no-repeat"></div>`
    slamIn(tl, card, t0, { from: 1.14, dx: dir * 12 * u, dy: dir * -2 * u, rot: dir * 4, d: 0.24 })
    tl.fromTo(card, { scale: 1 }, { scale: 1.035, duration: BEAT_HOLD, ease: 'none', immediateRender: false }, t0 + 0.24)
    cutAt(tl, card, t1)

    const ttl = el('div', 'kn', root, p.title)
    ttl.style.cssText += `;left:${cx - cw / 2}px;top:${cy + ch / 2 + 2.6 * u}px;font-size:${(portrait ? 5.4 : 4.6) * u}px;`
    const cat = el('div', 'mono', root, `${String(k + 1).padStart(2, '0')} / ${String(first.length).padStart(2, '0')} &nbsp;—&nbsp; ${p.category.replace(/ · /g, '  ·  ')}`)
    cat.style.cssText = `position:absolute;left:${cx - cw / 2}px;top:${cy + ch / 2 + (portrait ? 9.6 : 8.6) * u}px;font-size:${1.6 * u}px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);`
    slamIn(tl, ttl, t0 + 0.06, { from: 1.1, dy: 1.4 * u, d: 0.22 })
    slamIn(tl, cat, t0 + 0.1, { from: 1.04, d: 0.2 })
    cutAt(tl, ttl, t1)
    cutAt(tl, cat, t1)
    glitches.push({ node: ttl, t0: t0 + 0.06, em: 0.02 })
    cues.push({ t: t0, kind: 'slam' })
  })
  flashAt(tl, fx, MONTAGE, 0.55, 0.22)

  // ── 6–12 s: il muro che scorre ──────────────────────────────────────────
  const rows = portrait ? 7 : 5
  const tw = (portrait ? 40 : 31) * u
  const th = tw * 0.625
  const gx = 2.6 * u
  const pitch = th + 2.6 * u
  const rowW = list.length * (tw + gx)
  const wallRoot = el('div', 'abs', root)
  wallRoot.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;perspective:${(portrait ? 135 : 118) * u}px;perspective-origin:50% 50%;`
  gsap.set(wallRoot, { autoAlpha: 0 })
  const cam = el('div', 'abs', wallRoot)
  cam.style.cssText = `left:${W / 2}px;top:${H * 0.5}px;width:0;height:0;transform-style:preserve-3d;`
  const plane = el('div', 'abs', cam)
  plane.style.cssText = 'left:0;top:0;width:0;height:0;transform-style:preserve-3d;'
  gsap.set(cam, { rotationX: portrait ? 26 : 30, rotationZ: portrait ? -13 : -11, scale: 1.08 })
  const rowEls: Array<{ n: HTMLElement; dir: number; speed: number }> = []
  for (let r = 0; r < rows; r++) {
    const row = el('div', 'abs', plane)
    row.style.cssText = `left:${-rowW / 2}px;top:${(r - (rows - 1) / 2) * pitch - th / 2}px;width:${rowW}px;height:${th}px;`
    for (let i = 0; i < list.length; i++) {
      const p = list[(i + r * 3) % list.length]
      const t = el('div', 'm', row)
      t.style.cssText += `;left:${i * (tw + gx)}px;top:0;width:${tw}px;height:${th}px;border-radius:${0.9 * u}px;font-size:${tw / 50}px;`
      t.innerHTML = `<div style="position:absolute;inset:0;background:url('${p.image}') top center / 100% auto no-repeat"></div>`
    }
    rowEls.push({ n: row, dir: r % 2 ? 1 : -1, speed: (7 + (r % 3) * 3.5) * u })
  }
  tl.set(wallRoot, { autoAlpha: 1 }, WALL[0])
  cutAt(tl, wallRoot, END)
  tl.fromTo(wallRoot, { scale: 1.3 }, { scale: 1, duration: 0.4, ease: 'expo.out', immediateRender: false }, WALL[0])
  tl.fromTo(cam, { scale: 1.08 }, { scale: portrait ? 4.6 : 4.2, duration: 1.0, ease: 'power3.in', immediateRender: false }, WALL[1] - 1.0)
  flashAt(tl, fx, WALL[0], 0.7, 0.25)
  cues.push({ t: WALL[0], kind: 'slam' }, { t: WALL[1] - 1.05, kind: 'swell', d: 1.0 }, { t: WALL[1] - 0.05, kind: 'whoosh', d: 0.5, v: 3 })

  // parole che battono sopra il muro
  TAGS.forEach((w, i) => {
    const t0 = WALL[0] + 0.5 + i * 1.0
    const t1 = i < TAGS.length - 1 ? t0 + 1.0 : WALL[1] - 1.0
    const tag = el('div', 'kn', root)
    tag.style.cssText += `;left:${W / 2}px;top:${H * 0.5}px;font-size:${(portrait ? 15 : 14) * u}px;transform-origin:50% 50%;`
    const inner = el('span', 'wd', tag, w)
    inner.style.cssText = `display:inline-block;background:#F2F0EB;color:#080B14;padding:.08em .34em .16em;border-radius:.2em;box-shadow:0 1.2em 3em -1em rgba(8,11,20,.5);`
    const tilt = -3 + (i % 2) * 5
    gsap.set(tag, { xPercent: -50, yPercent: -50 })
    slamIn(tl, tag, t0, { from: 1.5, rot: tilt + 7, rotTo: tilt, d: 0.22 })
    cutAt(tl, tag, t1)
    cues.push({ t: t0, kind: 'slam' })
  })

  // ── 12–16 s: chiusura ───────────────────────────────────────────────────
  const fsEnd = (portrait ? 11.4 : 14.2) * u
  const endTop = portrait ? H * 0.3 : H * 0.5 - 25 * u
  const endBox = el('div', 'kn', root)
  place(endBox, 0, endTop, W)
  endBox.style.fontSize = `${fsEnd}px`
  endBox.style.textAlign = 'center'
  const lines = ['Il prossimo', 'potrebbe essere', '<span class="serif">il tuo.</span>']
  lines.forEach((html, i) => {
    const row = el('div', '', endBox)
    const w = el('span', 'wd', row, html)
    const t0 = END + bt(i)
    slamIn(tl, w, t0, { from: 1.3, dx: i % 2 ? 2 * u : -2 * u })
    glitches.push({ node: w, t0 })
    cues.push({ t: t0, kind: 'slam' })
  })
  flashAt(tl, fx, END, 0.9, 0.3)
  const endY = endTop + fsEnd * 3.3
  const centered = (top: number) => {
    const n = el('div', 'abs', root)
    n.style.cssText = `left:0;top:${top}px;width:${W}px;display:flex;justify-content:center;`
    return n
  }
  const ctaRow = centered(endY)
  const cta = el('div', 'pill', ctaRow, `<span>Parliamo del tuo progetto</span><span class="go">↗</span>`)
  cta.style.cssText = `font-size:${2.7 * u}px;padding:.62em .7em .62em 1.4em;`
  slamIn(tl, cta, END + bt(3), { from: 1.18, d: 0.26 })
  const urlRow = centered(endY + 9.6 * u)
  const url = el('p', 'mono', urlRow, 'marcovittorino.com')
  url.style.cssText = `font-size:${2.3 * u}px;letter-spacing:.12em;color:#fff;font-weight:500;`
  fadeIn(tl, url, END + bt(4), 0.3, 8)
  const roleRow = centered(endY + 14 * u)
  const role = el('p', 'mono', roleRow, 'Consulente business e informatico · Calabria')
  role.style.cssText = `font-size:${1.6 * u}px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.72);`
  fadeIn(tl, role, END + bt(5), 0.3, 8)
  cues.push({ t: END + bt(3), kind: 'pop', v: 3 }, { t: END + bt(4), kind: 'chime', v: 1 })

  const names = list.map((p) => p.title).join(' · ')
  const ticker = makeTicker(root, names, 0, portrait ? H - 14 * u : H - 5.6 * u, W, 1.7 * u, 10 * u, 'rgba(255,255,255,.5)')
  gsap.set(ticker.node, { autoAlpha: 0 })
  tl.set(ticker.node, { autoAlpha: 1 }, END + bt(2))

  tl.set({}, {}, DURATION)

  function seek(t: number) {
    tl.time(t, false)
    counter.render(t)
    applyGlitch(glitches, t)
    ticker.render(t)
    root.style.transform = `scale(${(1 + 0.012 * pulse(t)).toFixed(4)})`
    if (t >= WALL[0] && t < WALL[1]) for (const r of rowEls) r.n.style.transform = `translateX(${(r.dir * r.speed * (t - WALL[0])).toFixed(2)}px)`
  }

  return { duration: DURATION, cues, seek, meta: { bpm: BPM } }
}
