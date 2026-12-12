// Colonna sonora sintetica sui tempi del video: tappeto morbido, battitura, passaggi, campanelle.
//   node audio.mjs --cues cues.json --out audio.wav
import fs from 'node:fs'

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]]] : a), []))
const { duration, cues, meta } = JSON.parse(fs.readFileSync(args.cues, 'utf8'))
const BPM = meta?.bpm || 0 // se c'è un tempo, si aggiungono cassa, charleston e basso
const BEAT = BPM ? 60 / BPM : 0
const SR = 44100
const N = Math.ceil((duration + 1.5) * SR)
const L = new Float32Array(N)
const R = new Float32Array(N)
const bedL = new Float32Array(N) // tappeto e basso: abbassati a ogni colpo di cassa
const bedR = new Float32Array(N)
let TL = L
let TR = R
let seed = 1234567
const rnd = () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const TAU = Math.PI * 2
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

function mix(startSec, len, gen, pan = 0) {
  const s0 = Math.max(0, Math.floor(startSec * SR))
  const n = Math.min(Math.floor(len * SR), N - s0)
  const gl = Math.cos(((pan + 1) * Math.PI) / 4)
  const gr = Math.sin(((pan + 1) * Math.PI) / 4)
  for (let i = 0; i < n; i++) {
    const v = gen(i / SR, i)
    TL[s0 + i] += v * gl
    TR[s0 + i] += v * gr
  }
}

// ── tappeto: quattro accordi che si danno il cambio ──────────────────────
const CHORDS = [
  [110, 164.81, 261.63, 392, 493.88], // La min 9
  [87.31, 130.81, 220, 329.63, 392], // Fa maj 7
  [130.81, 196, 329.63, 493.88, 587.33], // Do maj 9
  [98, 146.83, 246.94, 329.63, 440], // Sol 6/9
]
if (BPM) {
  TL = bedL
  TR = bedR
  const bar = BEAT * 4
  const bars = Math.ceil((duration + 1) / bar)
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar
    CHORDS[b % 4].forEach((f, k) => {
      const ph = rnd() * TAU
      for (const [side, det] of [[-0.5, 0.0012], [0.5, -0.0012]]) {
        mix(t0, bar + 0.25, (x) => {
          const env = smooth(x / 0.06) * (1 - smooth((x - (bar - 0.1)) / 0.35))
          const ff = f * (1 + det)
          return env * (Math.sin(TAU * ff * x + ph) * 0.5 + Math.sin(TAU * ff * 2 * x + ph) * 0.12 + Math.sin(TAU * ff * 3 * x) * 0.05) * 0.034
        }, side)
      }
    })
  }
  TL = L
  TR = R
} else {
  const seg = (duration + 2) / CHORDS.length
  CHORDS.forEach((notes, ci) => {
    const t0 = ci * seg - 1.2
    const t1 = (ci + 1) * seg + 1.2
    notes.forEach((f, k) => {
      const ph = rnd() * TAU
      for (const [side, det] of [[-0.55, 0.0011], [0.55, -0.0011]]) {
        mix(
          Math.max(0, t0),
          t1 - Math.max(0, t0),
          (t) => {
            const tt = t + Math.max(0, t0)
            const env = smooth((tt - t0) / 1.8) * (1 - smooth((tt - (t1 - 1.8)) / 1.8))
            const tr = 1 + 0.12 * Math.sin(TAU * 0.11 * tt + ph + k)
            const ff = f * (1 + det)
            return env * tr * (Math.sin(TAU * ff * tt + ph) * 0.5 + Math.sin(TAU * ff * 2 * tt + ph * 2) * 0.13 + Math.sin(TAU * ff * 3 * tt) * 0.04) * 0.055
          },
          side
        )
      }
    })
  })
}

// ── effetti ─────────────────────────────────────────────────────────────
function tick(t, v) {
  const f = 1500 + v * 900
  mix(t, 0.035, (x) => {
    const e = Math.exp(-x * 240)
    return (Math.sin(TAU * f * x) * 0.8 + (rnd() - 0.5) * 0.18) * e * smooth(x / 0.0015) * 0.034
  }, (v - 0.5) * 0.4)
}
function whoosh(t, d, v = 0) {
  let low = 0, band = 0
  const f0 = 280 + v * 20, f1 = 3800
  mix(t, d + 0.4, (x) => {
    const p = Math.min(1, x / d)
    const fc = f0 * Math.pow(f1 / f0, p * p)
    const f = 2 * Math.sin((Math.PI * fc) / SR)
    const xin = rnd() - 0.5
    low += f * band
    const high = xin - low - 0.28 * band
    band += f * high
    const env = Math.sin(Math.PI * Math.min(1, x / (d + 0.4)) ** 0.8) ** 1.4
    return band * env * 0.15
  }, 0)
}
function pop(t, v) {
  const notes = [523.25, 587.33, 659.25, 783.99, 880]
  const f = notes[Math.floor(v) % 5]
  mix(t, 0.22, (x) => {
    const e = Math.exp(-x * 24)
    const fr = f * (1 + 0.5 * Math.exp(-x * 60))
    return Math.sin(TAU * fr * x) * e * smooth(x / 0.002) * 0.11 + (rnd() - 0.5) * Math.exp(-x * 220) * 0.03
  }, ((Math.floor(v) % 3) - 1) * 0.3)
}
function chime(t, v) {
  const f = v ? 1567.98 : 1318.51
  mix(t, 2.4, (x) => {
    let s = 0
    for (const [m, a, dc] of [[1, 1, 2.2], [2.76, 0.4, 3.4], [5.4, 0.16, 5.5], [0.5, 0.35, 1.6]]) s += Math.sin(TAU * f * m * x) * a * Math.exp(-x * dc)
    return s * 0.075 * smooth(x / 0.004)
  }, 0)
}
function count(t, d, v) {
  const n = Math.floor(d * 26)
  for (let i = 0; i < n; i++) {
    const p = i / n
    const f = 900 + p * 1500 + v * 120
    mix(t + (i / n) * d * (1 - 0.35 * p), 0.04, (x) => Math.sin(TAU * f * x) * Math.exp(-x * 120) * 0.04, 0.25 * (v - 1))
  }
}
function swell(t, d) {
  let low = 0, band = 0
  mix(t, d + 0.25, (x) => {
    const p = Math.min(1, x / d)
    const fc = 220 * Math.pow(7, p)
    const f = 2 * Math.sin((Math.PI * fc) / SR)
    low += f * band
    const high = rnd() - 0.5 - low - 0.4 * band
    band += f * high
    const env = Math.pow(p, 2.2) * (1 - smooth((x - d) / 0.25))
    return (band * 0.1 + Math.sin(TAU * (110 + 330 * p * p) * x) * 0.03) * env
  }, 0)
}
function thud(t) {
  mix(t, 0.9, (x) => {
    const fr = 46 + 70 * Math.exp(-x * 14)
    return (Math.sin(TAU * fr * x) * Math.exp(-x * 5.5) * 0.3) + (rnd() - 0.5) * Math.exp(-x * 120) * 0.08
  }, 0)
}

// ── ritmo: cassa, charleston, battito di mani, basso, arpeggio ─────────────
function kick(t, g = 0.5) {
  mix(t, 0.4, (x) => {
    const ph = TAU * (45 * x + (110 / 30) * (1 - Math.exp(-30 * x)))
    return (Math.sin(ph) * Math.exp(-x * 9) * smooth(x / 0.0012) + (rnd() - 0.5) * Math.exp(-x * 450) * 0.22) * g
  }, 0)
}
function hat(t, open, g) {
  let prev = 0
  mix(t, open ? 0.28 : 0.06, (x) => {
    const n = rnd() - 0.5
    const hp = n - prev * 0.92
    prev = n
    return hp * Math.exp(-x * (open ? 14 : 70)) * g
  }, open ? 0.25 : -0.2)
}
function clap(t, g = 0.15) {
  let lp = 0
  mix(t, 0.3, (x) => {
    const n = rnd() - 0.5
    lp += 0.45 * (n - lp)
    const hp = n - lp
    let env = Math.exp(-x * 20) * 0.6
    for (const d of [0, 0.011, 0.022]) if (x >= d) env += Math.exp(-(x - d) * 85) * 0.5
    return (hp * 1.6 + Math.sin(TAU * 190 * x) * 0.15 * Math.exp(-x * 40)) * env * g
  }, 0.08)
}
const ROOTS = [55, 43.65, 65.41, 49]
function bassNote(t, f, len = 0.32, g = 0.13) {
  let lp = 0
  mix(t, len + 0.05, (x) => {
    const env = smooth(x / 0.006) * (1 - smooth((x - len) / 0.05))
    const saw = 2 * ((f * x) % 1) - 1
    lp += 0.07 * (saw - lp)
    return (lp * 1.4 + Math.sin(TAU * f * x) * 0.6) * env * g
  }, 0)
}
function pluck(t, f, g, pan) {
  mix(t, 0.22, (x) => Math.sin(TAU * f * x) * Math.exp(-x * 20) * smooth(x / 0.002) * g * (1 + 0.3 * Math.sin(TAU * f * 2 * x)), pan)
}
if (BPM) {
  const beats = Math.floor((duration + 0.5) / BEAT)
  for (let b = 0; b < beats; b++) {
    const t = b * BEAT
    kick(t)
    hat(t + BEAT / 2, b % 4 === 3, b % 4 === 3 ? 0.07 : 0.045)
    if (b % 4 === 1 || b % 4 === 3) clap(t)
    // 16simi leggeri, per dare movimento
    hat(t + BEAT / 4, false, 0.018)
    hat(t + (BEAT * 3) / 4, false, 0.018)
  }
  // basso (abbassato dalla cassa) e arpeggio
  TL = bedL
  TR = bedR
  const bar = BEAT * 4
  for (let bi = 0; bi * bar < duration + 0.5; bi++) {
    const f = ROOTS[bi % 4]
    for (const off of [0, 1.5, 2, 3.5]) bassNote(bi * bar + off * BEAT, off === 1.5 || off === 3.5 ? f * 2 : f, off === 0 || off === 2 ? 0.4 : 0.22)
  }
  TL = L
  TR = R
  const steps = Math.floor((duration + 0.5) / (BEAT / 2))
  for (let i = 0; i < steps; i++) {
    const bi = Math.floor(i / 8)
    const notes = CHORDS[bi % 4]
    const n = [4, 2, 3, 1, 4, 3, 2, 0][i % 8]
    pluck(i * (BEAT / 2), notes[n] * 2, i % 2 ? 0.014 : 0.02, (i % 4) * 0.25 - 0.4)
  }
}
function slam(t) {
  mix(t, 0.7, (x) => {
    const fr = 35 + 25 * Math.exp(-x * 16)
    return Math.sin(TAU * fr * x) * Math.exp(-x * 5) * 0.3 + (rnd() - 0.5) * Math.exp(-x * 90) * 0.14
  }, 0)
}

for (const c of cues) {
  if (c.kind === 'tick') { if ((c.v ?? 0.5) < 0.72) tick(c.t, c.v ?? 0.5) }
  else if (c.kind === 'whoosh') whoosh(c.t, c.d ?? 1.0, c.v ?? 0)
  else if (c.kind === 'pop') pop(c.t, c.v ?? 0)
  else if (c.kind === 'chime') chime(c.t, c.v ?? 0)
  else if (c.kind === 'count') count(c.t, c.d ?? 1.5, c.v ?? 0)
  else if (c.kind === 'swell') swell(c.t, c.d ?? 1.5)
  else if (c.kind === 'thud') thud(c.t)
  else if (c.kind === 'slam') slam(c.t)
}

// ── un po' di spazio: tre linee di ritardo ───────────────────────────────
const taps = [[0.083, 0.3], [0.127, 0.24], [0.191, 0.18], [0.263, 0.12]]
const wetL = new Float32Array(N), wetR = new Float32Array(N)
for (const [d, g] of taps) {
  const o = Math.floor(d * SR)
  for (let i = o; i < N; i++) {
    wetL[i] += R[i - o] * g
    wetR[i] += L[i - o] * g
  }
}
let peak = 0
for (let i = 0; i < N; i++) {
  // il tappeto "respira" con la cassa
  const duck = BPM ? 1 - 0.58 * Math.exp(-((i / SR) % BEAT) / 0.1) : 1
  L[i] += wetL[i] * 0.55 + bedL[i] * duck
  R[i] += wetR[i] * 0.55 + bedR[i] * duck
}
// dissolvenze
for (let i = 0; i < N; i++) {
  const t = i / SR
  const g = smooth(t / (BPM ? 0.03 : 0.4)) * (1 - smooth((t - (duration - 1.6)) / 1.5))
  L[i] *= g
  R[i] *= g
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
const k = 0.89 / (peak || 1)
const out = Buffer.alloc(44 + N * 4)
out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8)
out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24)
out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) {
  out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * k * 32767))), 44 + i * 4)
  out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * k * 32767))), 46 + i * 4)
}
fs.writeFileSync(args.out, out)
console.log(`audio ${args.out}: ${duration}s, ${cues.length} suoni, picco ${peak.toFixed(2)}`)
