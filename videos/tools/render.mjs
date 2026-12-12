// Registra un video dalla pagina /videos/player.html, un fotogramma alla volta, e lo codifica con ffmpeg.
//   node render.mjs --v sistema --f 16x9 --out out.mp4 [--audio a.wav] [--fps 30] [--scale 1]
//   node render.mjs --v sistema --f 9x16 --stills 1,6,12 --out /tmp/prefix      (solo immagini PNG di prova)
// Richiede: puppeteer-core, Chrome, ffmpeg, e il server di sviluppo di Vite acceso.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import fs from 'node:fs'

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]]] : a), []))
const V = args.v ?? 'sistema'
const F = args.f ?? '16x9'
const FPS = Number(args.fps ?? 30)
const SCALE = Number(args.scale ?? 1)
const BASE = args.base ?? 'http://localhost:5173'
const [W, H] = F === '9x16' ? [1080, 1920] : F === '1x1' ? [1080, 1080] : F === '4x5' ? [1080, 1350] : F === 'og' ? [1200, 630] : [1920, 1080]
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
  defaultViewport: { width: W, height: H, deviceScaleFactor: SCALE },
})
const page = await browser.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await page.goto(`${BASE}/videos/player.html?v=${V}`, { waitUntil: 'networkidle2', timeout: 90000 })
await page.waitForFunction('window.__ready === true', { timeout: 90000 })
const duration = await page.evaluate('window.__duration')

if (args.cues) {
  fs.writeFileSync(args.cues, JSON.stringify({ duration, cues: await page.evaluate('window.__cues'), meta: await page.evaluate('window.__meta') }))
}

if (args.stills) {
  for (const t of args.stills.split(',').map(Number)) {
    await page.evaluate((x) => window.__seek(x), t)
    await page.screenshot({ path: `${args.out}-${String(t).replace('.', '_')}.png`, type: 'png' })
  }
  console.log('errori', JSON.stringify(errs.slice(0, 5)))
  await browser.close().catch(() => {})
  process.exit(0)
}

if (args.cues && !args.out) {
  await browser.close().catch(() => {})
  process.exit(0)
}

const n = Math.round(duration * FPS)
const from = Number(args.from ?? 0)
const to = Number(args.to ?? n)
const ff = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-']
if (args.audio) ff.push('-i', args.audio)
ff.push('-vf', `scale=${W}:${H}:flags=lanczos`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-r', String(FPS))
if (args.audio) ff.push('-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-shortest')
ff.push(args.out)
const enc = spawn('ffmpeg', ff, { stdio: ['pipe', 'inherit', 'inherit'] })
const done = new Promise((r) => enc.on('close', r))

const t0 = Date.now()
for (let i = from; i < to; i++) {
  await page.evaluate((x) => window.__seek(x), i / FPS)
  const buf = await page.screenshot({ type: 'png', optimizeForSpeed: true })
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r))
  if (i % 60 === 0) console.log(`${V} ${F}: ${i}/${n}  (${Math.round((Date.now() - t0) / 1000)}s)`)
}
enc.stdin.end()
await done
console.log(`fatto ${args.out} · ${((Date.now() - t0) / 1000).toFixed(0)}s · errori`, JSON.stringify(errs.slice(0, 5)))
await browser.close().catch(() => {})
process.exit(0)
