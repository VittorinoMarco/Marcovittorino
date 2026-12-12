import gsap from 'gsap'
import { projects } from '../src/data/projects'
import { Typer, clamp01, el, fadeIn, fadeOut, place, type Cue, type Ctx, type Scene, type Seg } from './common'

/**
 * Video 3 · "Lavori"
 * Volo in prospettiva sopra una pagina di siti reali, poi la camera si raddrizza su un progetto.
 * Usa solo le anteprime già pubbliche nel portfolio, escluse quelle con dominio non ancora collegato.
 */

const COBALT = '#2341F5'
const DURATION = 19
const FEATURED = 'spiritoalchemico'
const STAT_SITES = 150

export async function sceneLavori(frame: HTMLElement, c: Ctx): Promise<Scene> {
  const { W, H, u, portrait } = c
  const cues: Cue[] = []
  const tl = gsap.timeline({ paused: true })
  const typers: Typer[] = []
  const per = 0.042

  const list = projects.filter((p) => p.image && !p.soon)
  const feat = list.find((p) => p.id === FEATURED)
  if (!feat) throw new Error('progetto in primo piano non trovato')
  const others = list.filter((p) => p.id !== FEATURED)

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

  // alone di fondo
  const glow = el('div', 'glow', frame)
  glow.style.cssText = `left:${W * 0.5 - 30 * u}px;top:${H * 0.5 - 30 * u}px;width:${60 * u}px;height:${60 * u}px;background:radial-gradient(circle,rgba(35,65,245,.32),transparent 70%)`

  // ── geometria della pagina inclinata ────────────────────────────────────
  const cols = portrait ? 2 : 3
  const rows = portrait ? 6 : 4
  const tw = (portrait ? 46 : 44) * u
  const th = tw * 0.625
  const gx = (portrait ? 5 : 5) * u
  const pitch = th + (portrait ? 9 : 8.5) * u
  const slots: Array<{ x: number; y: number }> = []
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) slots.push({ x: (k - (cols - 1) / 2) * (tw + gx), y: (r - (rows - 1) / 2) * pitch })
  const fSlot = portrait ? 3 * cols + 0 : 2 * cols + 1 // riga 3 (colonna sinistra) in verticale, riga 2 al centro in orizzontale
  const tiles = slots.map((s, i) => {
    const p = i === fSlot ? feat : others[(i > fSlot ? i - 1 : i) % others.length]
    return { ...s, p, featured: i === fSlot }
  })

  const cx = W / 2
  const cy = H * (portrait ? 0.54 : 0.56)
  const stage3d = el('div', 'abs', frame)
  stage3d.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;perspective:${(portrait ? 120 : 118) * u}px;perspective-origin:50% 50%;`
  const cam = el('div', 'abs', stage3d)
  cam.style.cssText = `left:${cx}px;top:${cy}px;width:0;height:0;transform-style:preserve-3d;`
  const plane = el('div', 'abs', cam)
  plane.style.cssText = 'left:0;top:0;width:0;height:0;transform-style:preserve-3d;'

  const els = tiles.map((t) => {
    const n = el('div', 'm', plane)
    n.style.cssText += `;left:${t.x - tw / 2}px;top:${t.y - th / 2}px;width:${tw}px;height:${th}px;border-radius:${1.1 * u}px;font-size:${tw / 50}px;`
    n.innerHTML = `<div style="position:absolute;inset:0;background:url('${t.p.image}') top center / 100% auto no-repeat"></div>
      <div style="position:absolute;left:1.6em;bottom:1.6em;display:flex;align-items:center;gap:.8em;background:rgba(242,240,235,.94);border-radius:99px;padding:.6em 1.4em;font-weight:600;font-size:2.1em;white-space:nowrap;box-shadow:0 .6em 1.8em -.6em rgba(8,11,20,.4)"><span style="width:.7em;height:.7em;border-radius:50%;background:${t.featured ? '#FF5A2C' : COBALT}"></span>${t.p.title}</div>`
    return n
  })
  const fi = tiles.findIndex((t) => t.featured)
  const fx = tiles[fi].x
  const fy = tiles[fi].y

  // movimento della camera
  const tilt = 57
  const finalScale = ((portrait ? 86 : 84) * u) / tw
  const D = pitch * (portrait ? 3.1 : 2.4)
  tl.fromTo(plane, { y: -fy - D }, { y: -fy, duration: 7.2, ease: 'sine.inOut' }, 1.5)
  tl.fromTo(cam, { rotationX: tilt, rotationZ: -5 }, { rotationX: tilt, rotationZ: 3, duration: 7.2, ease: 'sine.inOut' }, 1.5)
  tl.to(cam, { rotationX: 0, rotationZ: 0, scale: finalScale, duration: 1.9, ease: 'power3.inOut' }, 8.0)
  tl.to(plane, { x: -fx, duration: 1.9, ease: 'power3.inOut' }, 8.0)
  tl.fromTo(cam, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 1.3)
  // lascia il progetto in primo piano e saluta
  tl.to(cam, { autoAlpha: 0, y: -6 * u, duration: 0.6, ease: 'power2.in' }, 13.9)
  cues.push({ t: 1.35, kind: 'swell', d: 2.2 }, { t: 1.4, kind: 'whoosh', d: 3.2 }, { t: 7.9, kind: 'whoosh', d: 1.4 }, { t: 9.75, kind: 'thud' })

  // ── testi ───────────────────────────────────────────────────────────────
  const capFs = (portrait ? 8.6 : 6.6) * u
  const capW = portrait ? 90 * u : 120 * u
  function caption(a: Seg[], b: Seg[] | null, t: number, end: number, top: number, scale = 1) {
    const box = el('div', 'cap', frame)
    place(box, (W - capW) / 2, top, capW)
    box.style.fontSize = `${capFs * scale}px`
    box.style.textAlign = 'center'
    const da = el('div', 'a', box)
    typers.push(new Typer(da, a, t, a.reduce((s, x) => s + x.s.length, 0) * per, cues))
    if (b) {
      const db = el('div', 'b', box)
      typers.push(new Typer(db, b, t + a.reduce((s, x) => s + x.s.length, 0) * per + 0.15, b.reduce((s, x) => s + x.s.length, 0) * per, cues))
    }
    fadeIn(tl, box, t - 0.05, 0.01, 0)
    if (end < 90) fadeOut(tl, box, end, 0.4)
    return box
  }
  const eye = el('p', 'mono', frame, 'Lavori scelti')
  eye.style.cssText = `position:absolute;left:0;right:0;top:${portrait ? 8 * u : 3.4 * u}px;text-align:center;font-size:${1.6 * u}px;letter-spacing:.22em;text-transform:uppercase;color:rgba(8,11,20,.5);`
  fadeIn(tl, eye, 0.2, 0.7, 8)
  fadeOut(tl, eye, 9.0, 0.4)
  caption([{ s: `Oltre ${STAT_SITES} siti,` }], [{ s: 'alcuni li vedi ' }, { s: 'qui.', cls: 'serif' }], 0.5, 3.3, portrait ? 10 * u : 7.5 * u)
  caption([{ s: 'Dall’idea al sistema:' }], [{ s: 'sito, software e ' }, { s: 'AI.', cls: 'serif' }], 9.5, 13.6, portrait ? 13 * u : 5.5 * u)
  const chipNote = el('p', 'mono', frame, 'Spirito Alchemico · identità, sito e vendita online')
  chipNote.style.cssText = `position:absolute;left:0;right:0;bottom:${portrait ? 24 * u : 3.4 * u}px;text-align:center;font-size:${1.55 * u}px;letter-spacing:.14em;text-transform:uppercase;color:rgba(8,11,20,.5);`
  fadeIn(tl, chipNote, 11.0, 0.6, 8)
  fadeOut(tl, chipNote, 13.5, 0.3)

  // chiusura
  const endBox = caption([{ s: 'Il prossimo' }], [{ s: 'potrebbe essere ' }, { s: 'il tuo.', cls: 'serif' }], 14.3, 99, portrait ? 44 * u : 20 * u, 1.1)
  void endBox
  const ctaTop = portrait ? 78 * u : 52 * u
  const cta = el('div', 'pill', frame, `<span>Parliamo del tuo progetto</span><span class="go">↗</span>`)
  cta.style.cssText = `position:absolute;left:50%;top:${ctaTop}px;font-size:${2.9 * u}px;padding:.62em .7em .62em 1.5em;white-space:nowrap;`
  tl.set(cta, { xPercent: -50 }, 0)
  fadeIn(tl, cta, 16.0, 0.6, 14)
  const url = el('p', 'mono', frame, 'marcovittorino.com')
  url.style.cssText = `position:absolute;left:0;right:0;top:${ctaTop + 9.4 * u}px;text-align:center;font-size:${2.3 * u}px;letter-spacing:.12em;color:${COBALT};font-weight:500;`
  fadeIn(tl, url, 16.6, 0.6, 10)
  const role = el('p', 'mono', frame, 'Marco Vittorino · Consulente business e informatico · Calabria')
  role.style.cssText = `position:absolute;left:0;right:0;top:${ctaTop + 14.2 * u}px;text-align:center;font-size:${1.55 * u}px;letter-spacing:.14em;text-transform:uppercase;color:rgba(8,11,20,.5);`
  fadeIn(tl, role, 17.2, 0.6, 8)
  cues.push({ t: 16.0, kind: 'pop', v: 3 }, { t: 16.7, kind: 'chime', v: 1 }, { t: 0.5, kind: 'swell', d: 1.2 })

  tl.set({}, {}, DURATION)

  const fade = (t: number) => clamp01((t - 8.3) / 1.3)

  function seek(t: number) {
    tl.time(t, false)
    for (const ty of typers) ty.render(t)
    const py = gsap.getProperty(plane, 'y') as number
    const rx = gsap.getProperty(cam, 'rotationX') as number
    const f = fade(t)
    els.forEach((n, i) => {
      const tile = tiles[i]
      const sy = tile.y + py // posizione lungo la pagina rispetto al centro: negativo = lontano
      let a = clamp01((sy + 2.6 * pitch) / (1.1 * pitch))
      let blur = Math.max(0, (-sy - 0.55 * pitch) / pitch) * 5 + (rx < 5 ? 0 : 0)
      if (!tile.featured) {
        a *= 1 - f
        blur += f * 6
      } else {
        a = clamp01(a + f)
        blur = blur * (1 - f)
      }
      n.style.opacity = a.toFixed(3)
      n.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : 'none'
    })
    glow.style.transform = `translate(${Math.sin(t * 0.3) * 5 * u}px, ${Math.cos(t * 0.24) * 3 * u}px)`
  }

  return { duration: DURATION, cues, seek }
}
