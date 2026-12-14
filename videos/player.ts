import { sceneAi } from './scene-ai'
import { sceneLavori } from './scene-lavori'
import { sceneOg } from './scene-og'
import { sceneRaffica } from './scene-raffica'
import { sceneRitmo } from './scene-ritmo'
import { sceneWa } from './scene-wa'
import { sceneRisultati } from './scene-risultati'
import { sceneSistema } from './scene-sistema'
import type { Cue, Ctx, Scene } from './common'

declare global {
  interface Window {
    __ready?: boolean
    __duration?: number
    __cues?: Cue[]
    __seek?: (t: number) => void
    __meta?: Scene['meta']
  }
}

const q = new URLSearchParams(location.search)
const which = q.get('v') ?? 'sistema'

const factories: Record<string, (frame: HTMLElement, c: Ctx) => Scene | Promise<Scene>> = {
  sistema: sceneSistema,
  risultati: sceneRisultati,
  lavori: sceneLavori,
  og: sceneOg,
  ritmo: sceneRitmo,
  raffica: sceneRaffica,
  ai: sceneAi,
  wa: (f, c) => sceneWa(f, c, false),
  wadark: (f, c) => sceneWa(f, c, true),
}

async function main() {
  await Promise.all([
    document.fonts.load('700 40px "Hanken Grotesk"'),
    document.fonts.load('500 40px "Hanken Grotesk"'),
    document.fonts.load('400 40px "Hanken Grotesk"'),
    document.fonts.load('italic 40px "Instrument Serif"'),
    document.fonts.load('500 20px "JetBrains Mono"'),
    document.fonts.load('700 40px "Caveat"'),
  ])
  await document.fonts.ready

  const frame = document.getElementById('frame') as HTMLElement
  const W = window.innerWidth
  const H = window.innerHeight
  const portrait = H > W
  frame.classList.add(portrait ? 'portrait' : 'landscape')
  const ctx: Ctx = { W, H, u: Math.min(W, H) / 100, portrait }
  const make = factories[which]
  if (!make) throw new Error(`video sconosciuto: ${which}`)
  const scene = await make(frame, ctx)
  window.__duration = scene.duration
  window.__cues = scene.cues
  window.__seek = scene.seek
  window.__meta = scene.meta ?? {}
  scene.seek(0)
  window.__ready = true
}

void main()
