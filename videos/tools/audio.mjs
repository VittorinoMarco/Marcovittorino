// Colonna sonora sintetica sui tempi del video: tappeto morbido, battitura, passaggi, campanelle.
//   node audio.mjs --cues cues.json --out audio.wav
import fs from 'node:fs'

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]]] : a), []))
const { duration, cues } = JSON.parse(fs.readFileSync(args.cues, 'utf8'))
const SR = 44100
const N = Math.ceil((duration + 1.5) * SR)
const L = new Float32Array(N)
const R = new Float32Array(N)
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
    L[s0 + i] += v * gl
    R[s0 + i] += v * gr
  }
}

// ── tappeto: quattro accordi che si danno il cambio ──────────────────────
const CHORDS = [
  [110, 164.81, 261.63, 392, 493.88], // La min 9
  [87.31, 130.81, 220, 329.63, 392], // Fa maj 7
  [130.81, 196, 329.63, 493.88, 587.33], // Do maj 9
  [98, 146.83, 246.94, 329.63, 440], // Sol 6/9
]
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

for (const c of cues) {
  if (c.kind === 'tick') { if ((c.v ?? 0.5) < 0.72) tick(c.t, c.v ?? 0.5) }
  else if (c.kind === 'whoosh') whoosh(c.t, c.d ?? 1.0, c.v ?? 0)
  else if (c.kind === 'pop') pop(c.t, c.v ?? 0)
  else if (c.kind === 'chime') chime(c.t, c.v ?? 0)
  else if (c.kind === 'count') count(c.t, c.d ?? 1.5, c.v ?? 0)
  else if (c.kind === 'swell') swell(c.t, c.d ?? 1.5)
  else if (c.kind === 'thud') thud(c.t)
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
  L[i] += wetL[i] * 0.55
  R[i] += wetR[i] * 0.55
}
// dissolvenze
for (let i = 0; i < N; i++) {
  const t = i / SR
  const g = smooth(t / 0.4) * (1 - smooth((t - (duration - 1.6)) / 1.5))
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
