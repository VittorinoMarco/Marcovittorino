import { PORTRAIT } from '@/data/portrait'

export type PortraitMode = 'code' | 'business'

export const COLS = PORTRAIT.cols
export const ROWS = PORTRAIT.rows
export const N = COLS * ROWS
export const CELL_ASPECT = 1.85 // altezza / larghezza di una cella (deve combaciare con il bake)

/** Pool di glifi per livello di densità (1..9), per modalità. */
export const POOLS: Record<PortraitMode, string[][]> = {
  code: [
    ['.', '·'],
    [',', ':'],
    [';', '-', '_'],
    ['/', '\\', '=', '+'],
    ['(', ')', '[', ']', '*'],
    ['{', '}', '<', '>', '?'],
    ['#', '&', '$', '!'],
    ['0', '1', '%', '@'],
    ['@', '#', '&', '0'],
  ],
  business: [
    ['.', '·'],
    [',', ':'],
    ['-', '+', '~'],
    ['%', '=', '↗'],
    ['€', '$', '£', '%'],
    ['Σ', 'Δ', '%', '+'],
    ['€', '#', '$', '&'],
    ['€', 'Σ', '@', '%'],
    ['€', '@', 'Σ', '#'],
  ],
}

export const LEVEL = new Uint8Array(N)
export const BLUE = new Uint8Array(N)
export const SEED = new Uint8Array(N)
/** indici delle celle per classe (livello 1..9 × blu 0/1) per disegnare a lotti */
export const CLASSES: number[][] = Array.from({ length: 18 }, () => [])
export const FILLED: number[] = []

for (let r = 0; r < ROWS; r++) {
  const line = PORTRAIT.data[r] ?? ''
  for (let c = 0; c < COLS; c++) {
    const ch = line[c]
    const i = r * COLS + c
    SEED[i] = ((r * 73856093) ^ (c * 19349663)) % 251 & 255
    if (!ch || ch === ' ') continue
    const v = parseInt(ch, 36)
    const blue = v >= 10 ? 1 : 0
    const lvl = blue ? v - 10 : v
    if (lvl < 1) continue
    LEVEL[i] = lvl
    BLUE[i] = blue
    CLASSES[(lvl - 1) * 2 + blue].push(i)
    FILLED.push(i)
  }
}

export const INK = '#0A0E1A'
export const COBALT = '#2341F5'
export const SIGNAL = '#FF5A2C'

export function glyphFor(mode: PortraitMode, i: number): string {
  const pool = POOLS[mode][LEVEL[i] - 1]
  return pool[SEED[i] % pool.length]
}

