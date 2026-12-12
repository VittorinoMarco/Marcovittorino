import { ArrowUpRight, Clock, MousePointerClick, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RulerPicker } from '@/components/ui/RulerPicker'
import { FadeUp, RevealWords } from '@/components/ui/Reveal'

/* ───────────────────────── modello ───────────────────────── */

type Inputs = { visits: number; conv: number; value: number; hours: number }
type Scenario = { id: string; label: string; cro: number; traffic: number; time: number }

const SCENARIOS: Scenario[] = [
  { id: 'prudente', label: 'Prudente', cro: 0.12, traffic: 0.1, time: 0.2 },
  { id: 'realistico', label: 'Realistico', cro: 0.25, traffic: 0.22, time: 0.35 },
  { id: 'ambizioso', label: 'Ambizioso', cro: 0.4, traffic: 0.4, time: 0.55 },
]

const PRESETS: { id: string; label: string; v: Inputs }[] = [
  { id: 'ristorante', label: 'Ristorante / hotel', v: { visits: 3000, conv: 1.5, value: 100, hours: 10 } },
  { id: 'ecommerce', label: 'E-commerce', v: { visits: 12000, conv: 1.1, value: 75, hours: 14 } },
  { id: 'studio', label: 'Studio professionale', v: { visits: 1000, conv: 2.5, value: 600, hours: 8 } },
  { id: 'b2b', label: 'Azienda B2B', v: { visits: 2500, conv: 0.8, value: 1500, hours: 20 } },
]

const DEFAULTS: Inputs = { visits: 2500, conv: 1.2, value: 150, hours: 12 }
/** Costo orario ipotizzato del tempo speso in attività manuali. */
const HOURLY = 30
/** Somma dei fattori di avvio graduale sui primi 12 mesi (rampa lineare su 6 mesi). */
const RAMP = (m: number) => Math.min(1, m / 6)

function compute(i: Inputs, s: Scenario) {
  const base = ((i.visits * i.conv) / 100) * i.value
  const conv2 = i.conv * (1 + s.cro)
  const gainConv = ((i.visits * i.conv * s.cro) / 100) * i.value
  const gainTraffic = ((i.visits * s.traffic * conv2) / 100) * i.value
  const hoursSaved = i.hours * s.time
  const gainTime = (hoursSaved * HOURLY * 52) / 12
  const monthly = gainConv + gainTraffic + gainTime
  let year1 = 0
  for (let m = 1; m <= 12; m++) year1 += monthly * RAMP(m)
  return { base, conv2, gainConv, gainTraffic, gainTime, hoursSaved, monthly, year1, visits2: i.visits * (1 + s.traffic), after: base + gainConv + gainTraffic, days: (hoursSaved * 52) / 8 }
}

/* ───────────────────────── utilità ───────────────────────── */

const num = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
const eur = (n: number) => `€ ${num(n)}`
const pct = (n: number) => `${n.toFixed(1).replace('.', ',')}%`
const compact = (v: number) => (v >= 1000 ? `${(v / 1000).toString().replace('.', ',')}k` : String(v))

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Fa avvicinare dolcemente i numeri al valore obiettivo (un solo ciclo per tutti). */
function useSmooth(target: number[]): number[] {
  const [vals, setVals] = useState(target)
  const cur = useRef(target)
  const key = target.join('|')
  useEffect(() => {
    if (prefersReduced()) {
      cur.current = target
      setVals(target)
      return
    }
    let raf = 0
    const tick = () => {
      let moving = false
      const next = cur.current.map((v, i) => {
        const t = target[i] ?? 0
        const d = t - v
        if (Math.abs(d) < Math.max(0.01, Math.abs(t) * 0.0006)) return t
        moving = true
        return v + d * 0.14
      })
      cur.current = next
      setVals(next)
      if (moving) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return vals
}

/** Curva morbida (Catmull-Rom → Bézier) per il grafico. */
function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return ''
  let d = `M ${pts[0]![0]} ${pts[0]![1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!
    const p1 = pts[i]!
    const p2 = pts[i + 1]!
    const p3 = pts[i + 2] ?? p2
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

/* ───────────────────────── grafico ───────────────────────── */

function Chart({ monthly }: { monthly: number }) {
  const W = 600
  const H = 210
  const padL = 14
  const padR = 14
  const padT = 16
  const padB = 28
  const cum: number[] = [0]
  for (let m = 1; m <= 12; m++) cum.push(cum[m - 1]! + monthly * RAMP(m))
  const yMax = Math.max(1, cum[12]! * 1.1)
  const x = (m: number) => padL + (m / 12) * (W - padL - padR)
  const y = (v: number) => H - padB - (v / yMax) * (H - padT - padB)
  const pts = cum.map((v, m) => [x(m), y(v)] as [number, number])
  const line = smoothPath(pts)
  const area = `${line} L ${x(12)} ${H - padB} L ${x(0)} ${H - padB} Z`
  const last = pts[12]!

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Valore cumulato stimato nei primi dodici mesi">
      <defs>
        <linearGradient id="simArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5670FF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5670FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((g) => (
        <line key={g} x1={padL} x2={W - padR} y1={H - padB - g * (H - padT - padB)} y2={H - padB - g * (H - padT - padB)} stroke="rgba(242,240,235,0.07)" />
      ))}
      <rect x={x(0)} y={padT} width={x(6) - x(0)} height={H - padT - padB} fill="rgba(255,255,255,0.025)" />
      <text x={x(0) + 8} y={padT + 14} fontSize="10" fill="rgba(242,240,235,0.4)" fontFamily="JetBrains Mono, monospace">
        AVVIO GRADUALE
      </text>
      <text x={x(6) + 8} y={padT + 14} fontSize="10" fill="rgba(242,240,235,0.4)" fontFamily="JetBrains Mono, monospace">
        A REGIME
      </text>
      <path d={area} fill="url(#simArea)" />
      <path d={line} fill="none" stroke="#7F93FF" strokeWidth="2.5" strokeLinecap="round" />
      {[1, 3, 6, 9, 12].map((m) => (
        <text key={m} x={x(m)} y={H - 8} textAnchor="middle" fontSize="10" fill="rgba(242,240,235,0.45)" fontFamily="JetBrains Mono, monospace">
          {m === 1 ? 'mese 1' : m}
        </text>
      ))}
      <circle cx={last[0]} cy={last[1]} r="9" fill="#5670FF" opacity="0.25" />
      <circle cx={last[0]} cy={last[1]} r="4.5" fill="#F2F0EB" />
    </svg>
  )
}

/* ───────────────────────── sezione ───────────────────────── */

export function Simulator() {
  const navigate = useNavigate()
  const [inp, setInp] = useState<Inputs>(DEFAULTS)
  const [scenId, setScenId] = useState('realistico')
  const scen = SCENARIOS.find((s) => s.id === scenId) ?? SCENARIOS[1]!
  const r = useMemo(() => compute(inp, scen), [inp, scen])
  const [year1, gConv, gTraffic, gTime, monthly, hoursSaved] = useSmooth([r.year1, r.gainConv, r.gainTraffic, r.gainTime, r.monthly, r.hoursSaved])
  const set = <K extends keyof Inputs>(k: K) => (v: number) => setInp((p) => ({ ...p, [k]: v }))
  const activePreset = PRESETS.find((p) => p.v.visits === inp.visits && p.v.conv === inp.conv && p.v.value === inp.value && p.v.hours === inp.hours)?.id

  const parts = [
    { k: 'Conversioni', v: gConv ?? 0, c: '#5670FF' },
    { k: 'Più visite', v: gTraffic ?? 0, c: '#9FB0FF' },
    { k: 'Tempo recuperato', v: gTime ?? 0, c: '#FF5A2C' },
  ]
  const partsTotal = Math.max(1, parts.reduce((a, p) => a + p.v, 0))

  const askMessage = () =>
    `Ho provato il simulatore del sito: ${num(inp.visits)} visite al mese, conversione ${pct(inp.conv)}, valore medio ${eur(inp.value)}, ${inp.hours} ore a settimana di lavoro manuale. Nello scenario ${scen.label.toLowerCase()} la stima è circa ${eur(r.year1)} nel primo anno. Vorrei capire quanto è realistico sul mio caso.`

  const line = (a: string, b: string) => `${a.padEnd(19)}${b}`

  return (
    <section id="simulatore" className="relative overflow-hidden bg-ink py-24 text-bg md:py-36">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(242,240,235,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,240,235,0.05) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black 10%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black 10%, transparent 75%)',
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute -right-[10%] top-[10%] h-[60vh] w-[50vw] rounded-full opacity-60 blur-[130px]" style={{ background: 'radial-gradient(closest-side, rgba(35,65,245,0.35), transparent)' }} aria-hidden />

      <div className="relative mx-auto max-w-[1500px] px-6 md:px-10">
        <div className="flex items-start gap-3">
          <span className="eyebrow text-accent-light">Simulatore</span>
          <span className="eyebrow text-bg/45">Prova tu</span>
        </div>
        <RevealWords
          as="h2"
          text="Quanto stai *lasciando* sul tavolo?"
          className="display mt-6 max-w-[16ch] text-[clamp(2.4rem,6vw,5.6rem)] leading-[0.98] text-bg"
          accentClass="accent-serif text-accent-light"
        />
        <FadeUp className="mt-6 max-w-[40rem] text-[1.05rem] leading-relaxed text-bg/65">
          Muovi i righelli con i numeri della tua attività: l&apos;algoritmo stima cosa cambierebbe con un sito che converte, un po&apos; di analisi e meno lavoro manuale.
          È una stima basata su ipotesi dichiarate, non una promessa.
        </FadeUp>

        {/* preset + scenario */}
        <FadeUp className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bg/45">Parti da</span>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setInp(p.v)}
                aria-pressed={activePreset === p.id}
                className={`rounded-full border px-4 py-2 text-[0.84rem] font-semibold transition-colors ${
                  activePreset === p.id ? 'border-accent bg-accent text-bg' : 'border-bg/20 text-bg/70 hover:border-bg/50 hover:text-bg'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div role="radiogroup" aria-label="Scenario" className="relative inline-flex self-start rounded-full border border-bg/15 bg-bg/[0.06] p-1">
            <span
              className="absolute inset-y-1 rounded-full bg-bg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: 'calc((100% - 0.5rem) / 3)', transform: `translateX(${SCENARIOS.findIndex((s) => s.id === scenId) * 100}%)`, left: '0.25rem' }}
              aria-hidden
            />
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={scenId === s.id}
                onClick={() => setScenId(s.id)}
                className={`relative z-10 rounded-full px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] transition-colors md:px-5 ${scenId === s.id ? 'text-ink' : 'text-bg/65 hover:text-bg'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </FadeUp>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-8">
          {/* RIGHELLI */}
          <div className="min-w-0 space-y-4">
            {(
              [
                ['Visite al mese al tuo sito', inp.visits, set('visits'), { min: 250, max: 50000, step: 250, major: 5 }, (v: number) => num(v), compact],
                ['Chi visita e poi ti contatta o compra', inp.conv, set('conv'), { min: 0.2, max: 6, step: 0.1, major: 5 }, (v: number) => pct(v), (v: number) => `${v.toFixed(1).replace('.', ',')}`],
                ['Valore medio di un cliente o di un ordine', inp.value, set('value'), { min: 25, max: 3000, step: 25, major: 4 }, (v: number) => eur(v), compact],
                ['Ore a settimana in lavoro manuale ripetitivo', inp.hours, set('hours'), { min: 0, max: 60, step: 1, major: 5 }, (v: number) => `${v} h`, (v: number) => String(v)],
              ] as const
            ).map(([label, value, onChange, range, format, tickLabel]) => (
              <FadeUp key={label} className="rounded-[1.6rem] border border-bg/12 bg-bg/[0.05] px-5 pb-3 pt-5 backdrop-blur-xl md:px-7">
                <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-bg/55">{label}</p>
                <RulerPicker value={value} onChange={onChange} label={label} format={format} tickLabel={tickLabel} {...range} />
              </FadeUp>
            ))}
            <p className="flex items-center gap-2 px-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-bg/40">
              <MousePointerClick className="h-3.5 w-3.5" /> Trascina i righelli, usa le frecce o scorri col dito
            </p>
          </div>

          {/* RISULTATO */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <FadeUp className="overflow-hidden rounded-[1.8rem] border border-bg/15 bg-gradient-to-b from-bg/[0.09] to-bg/[0.03] p-6 shadow-[0_40px_120px_-50px_rgba(35,65,245,0.7)] backdrop-blur-xl md:p-9">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-bg/55">Stima nei primi 12 mesi</p>
              <p className="display mt-3 text-[clamp(3rem,7.2vw,6.6rem)] leading-[0.95] tracking-[-0.04em]" aria-live="polite">
                <span className="text-accent-light">+</span> {eur(year1 ?? 0)}
              </p>
              <p className="mt-3 text-[0.98rem] text-bg/65">
                a regime circa <strong className="font-semibold text-bg">{eur(monthly ?? 0)}</strong> in più al mese
              </p>

              <div className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-bg/10" aria-hidden>
                {parts.map((p) => (
                  <span key={p.k} style={{ width: `${(p.v / partsTotal) * 100}%`, background: p.c }} className="h-full" />
                ))}
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {parts.map((p, i) => (
                  <li key={p.k} className="rounded-2xl border border-bg/10 bg-ink/40 p-3.5">
                    <p className="flex items-center gap-2 text-[0.78rem] text-bg/60">
                      <i className="h-2 w-2 rounded-full" style={{ background: p.c }} />
                      {p.k}
                    </p>
                    <p className="mt-1.5 text-[1.15rem] font-semibold tabular-nums">{eur(p.v)}<span className="text-[0.72rem] font-normal text-bg/45"> /mese</span></p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-bg/45">
                      {i === 2 ? <Clock className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                      {i === 0 && <>conv. {pct(inp.conv)} → {pct(r.conv2)}</>}
                      {i === 1 && <>visite {num(inp.visits)} → {num(r.visits2)}</>}
                      {i === 2 && <>{(hoursSaved ?? 0).toFixed(1).replace('.', ',')} h/sett. liberate</>}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <Chart monthly={monthly ?? 0} />
              </div>
            </FadeUp>
          </div>
        </div>

        {/* LOG DELL'ALGORITMO + CTA */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
          <FadeUp className="overflow-hidden rounded-[1.6rem] border border-bg/12 bg-[#05070d]">
            <div className="flex items-center gap-2 border-b border-bg/10 px-5 py-3">
              <i className="h-2.5 w-2.5 rounded-full bg-signal" />
              <i className="h-2.5 w-2.5 rounded-full bg-bg/20" />
              <i className="h-2.5 w-2.5 rounded-full bg-bg/20" />
              <span className="ml-3 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-bg/40">come ragiona l&apos;algoritmo · scenario {scen.label.toLowerCase()}</span>
            </div>
            <pre className="overflow-x-auto px-5 py-5 font-mono text-[0.76rem] leading-[1.75] text-bg/75 md:text-[0.82rem]" aria-label="Calcolo passo per passo">
              <span className="text-accent-light">$ </span>
              {`stima --visite ${num(inp.visits)} --conv ${pct(inp.conv)} --valore ${eur(inp.value)}\n`}
              {line('visite/mese', `${num(inp.visits)} → ${num(r.visits2)}  (+${Math.round(scen.traffic * 100)}%)\n`)}
              {line('conversione', `${pct(inp.conv)} → ${pct(r.conv2)}  (+${Math.round(scen.cro * 100)}%)\n`)}
              {line('ricavi web/mese', `${eur(r.base)} → ${eur(r.after)}\n`)}
              {line('lavoro manuale', `${inp.hours} h → ${(inp.hours - r.hoursSaved).toFixed(1).replace('.', ',')} h a settimana\n`)}
              {line('tempo recuperato', `${eur(r.gainTime)}/mese a ${eur(HOURLY)}/h (≈ ${num(r.days)} giorni/anno)\n`)}
              {'─'.repeat(44)}
              {'\n'}
              <span className="text-bg">{line('extra a regime', `+ ${eur(r.monthly)}/mese\n`)}</span>
              <span className="text-bg">{line('primo anno', `+ ${eur(r.year1)}  (avvio graduale in 6 mesi)`)}</span>
              <span className="ml-1 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] animate-pulse bg-accent-light" aria-hidden />
            </pre>
          </FadeUp>

          <FadeUp className="flex flex-col justify-between gap-6 rounded-[1.6rem] border border-bg/12 bg-bg/[0.05] p-7 backdrop-blur-xl md:p-9">
            <div>
              <p className="display text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.05]">Questa è una stima. I numeri veri li calcoliamo insieme.</p>
              <p className="mt-4 text-[0.92rem] leading-relaxed text-bg/60">
                Le ipotesi: il sito migliora la conversione del {Math.round(scen.cro * 100)}%, analisi e marketing portano il {Math.round(scen.traffic * 100)}% di visite in più, l&apos;automazione libera il {Math.round(scen.time * 100)}% del lavoro manuale (valorizzato {eur(HOURLY)}/ora). Risultati e tempi reali dipendono dal tuo caso.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/contatti', { state: { message: askMessage() } })}
              data-cursor="Scrivimi"
              className="group flex items-center justify-between rounded-full bg-bg py-2.5 pl-7 pr-2.5 text-left text-[0.95rem] font-semibold text-ink transition-colors hover:bg-accent hover:text-bg"
            >
              Verifichiamolo sul tuo caso
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-bg transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </button>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
