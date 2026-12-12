import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Mockup animati in puro CSS/SVG. Tutte le misure sono in `em` e la base è legata
 * alla larghezza del contenitore (cqw): i mockup scalano perfettamente a qualsiasi dimensione.
 * Sono anteprime illustrative: non mostrano dati reali di clienti.
 */

/** Contenitore: scala il testo con la larghezza e mette in pausa le animazioni fuori schermo. */
export function Mock({ children, className = '', base = 2 }: { children: ReactNode; className?: string; base?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-live', e?.isIntersecting ?? false), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`mock h-full w-full ${className}`} style={{ containerType: 'inline-size' }}>
      <div className="h-full w-full" style={{ fontSize: `${base}cqw`, lineHeight: 1.25 }}>
        {children}
      </div>
    </div>
  )
}

export function CountUp({
  to,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1800,
  className = '',
}: {
  to: number
  decimals?: number
  prefix?: string
  suffix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const run = () => {
      const t0 = performance.now()
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / duration)
        setV(to * (1 - Math.pow(1 - p, 3)))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e?.isIntersecting) run()
      else setV(0)
    }, { threshold: 0.3 })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, duration])
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {v.toLocaleString('it-IT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

function Win({
  url,
  dark,
  children,
  className = '',
}: {
  url: string
  dark?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden ${dark ? 'bg-[#0b0f1a] text-white' : 'bg-white text-[#0a0e1a]'} ${className}`}
      style={{ borderRadius: '1.1em', boxShadow: '0 3em 6em -2.5em rgba(0,0,0,.55)', border: `1px solid ${dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)'}` }}
    >
      <div className="flex items-center" style={{ gap: '.45em', padding: '.7em 1em', borderBottom: `1px solid ${dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'}` }}>
        <i className="rounded-full bg-[#FF5A2C]" style={{ width: '.6em', height: '.6em' }} />
        <i className="rounded-full" style={{ width: '.6em', height: '.6em', background: dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.15)' }} />
        <i className="rounded-full" style={{ width: '.6em', height: '.6em', background: dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.15)' }} />
        <span
          className="flex-1 truncate rounded-full font-mono"
          style={{ marginLeft: '.8em', padding: '.15em .9em', fontSize: '.78em', background: dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)', color: dark ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.45)' }}
        >
          {url}
        </span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  )
}

const draw = (dur = 6, delay = 0): CSSProperties => ({
  strokeDasharray: 1,
  strokeDashoffset: 1,
  animation: `drawLine ${dur}s ease-in-out ${delay}s infinite`,
})

function LineChart({ colorA = '#5670FF', colorB = 'rgba(255,255,255,.28)', grid = 'rgba(255,255,255,.07)', id = 'a' }: { colorA?: string; colorB?: string; grid?: string; id?: string }) {
  const A = 'M0 62 C18 58 30 52 48 50 S78 36 100 34 S138 22 158 16 S188 8 200 3'
  return (
    <svg viewBox="0 0 200 80" className="h-full w-full" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colorA} stopOpacity=".5" />
          <stop offset="1" stopColor={colorA} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[16, 32, 48, 64].map((y) => (
        <line key={y} x1="0" x2="200" y1={y} y2={y} stroke={grid} strokeWidth=".5" vectorEffect="non-scaling-stroke" />
      ))}
      <path d={`${A} L200 80 L0 80 Z`} fill={`url(#g-${id})`} style={{ animation: 'fadeArea 6s ease-in-out infinite' }} />
      <path d="M0 66 C40 63 80 58 120 55 S180 47 200 45" stroke={colorB} strokeWidth="1.2" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      <path d={A} stroke={colorA} strokeWidth="2" strokeLinecap="round" pathLength={1} vectorEffect="non-scaling-stroke" style={draw(6)} />
    </svg>
  )
}

function Ring({ value, label, color }: { value: number; label: string; color: string }) {
  const rest = 1 - value / 100
  return (
    <div className="flex flex-col items-center" style={{ gap: '.3em' }}>
      <svg viewBox="0 0 36 36" style={{ width: '3.4em', height: '3.4em' }} className="-rotate-90">
        <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(0,0,0,.08)" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          style={{ ['--rest' as string]: rest, strokeDashoffset: 1, animation: 'ringFill 6s ease-out infinite' }}
        />
      </svg>
      <span className="font-mono" style={{ fontSize: '.62em', marginTop: '-3.2em', marginBottom: '1.8em', color: '#0a0e1a', fontWeight: 600 }}>
        {value}
      </span>
      <span style={{ fontSize: '.58em', color: 'rgba(0,0,0,.55)' }}>{label}</span>
    </div>
  )
}

/* ——— 1 · Consulenza strategica: cruscotto KPI ——— */
export function ConsultMock() {
  const kpis: [string, number, number, string, string][] = [
    ['Ricavi', 24.8, 1, '+', '%'],
    ['Margine', 38, 0, '', '%'],
    ['Nuovi lead', 1284, 0, '', ''],
  ]
  const bars: [string, number, string][] = [
    ['Organico', 86, '#5670FF'],
    ['Campagne', 64, '#FF5A2C'],
    ['Referral', 48, '#7BD3A3'],
    ['Diretto', 31, '#E7B04B'],
  ]
  return (
    <Mock>
      <Win url="cruscotto · strategia" dark>
        <div className="grid h-full" style={{ gridTemplateColumns: '1.55fr 1fr', gap: '1em', padding: '1em' }}>
          <div className="flex min-h-0 flex-col" style={{ gap: '1em' }}>
            <div className="grid grid-cols-3" style={{ gap: '.7em' }}>
              {kpis.map(([t, v, d, pre, suf], i) => (
                <div key={t} style={{ padding: '.8em', borderRadius: '.8em', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', animation: `popIn 6s ${i * 0.15}s infinite` }}>
                  <p className="font-mono uppercase" style={{ fontSize: '.6em', letterSpacing: '.12em', color: 'rgba(255,255,255,.45)' }}>{t}</p>
                  <p className="font-semibold" style={{ fontSize: '1.7em', marginTop: '.15em' }}>
                    <CountUp to={v} decimals={d} prefix={pre} suffix={suf} />
                  </p>
                </div>
              ))}
            </div>
            <div className="relative min-h-0 flex-1" style={{ padding: '.9em', borderRadius: '.8em', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: '.4em' }}>
                <span className="font-semibold" style={{ fontSize: '.8em' }}>Crescita vs obiettivo</span>
                <span className="font-mono" style={{ fontSize: '.6em', color: '#7BD3A3' }}>● in linea</span>
              </div>
              <div style={{ height: 'calc(100% - 1.6em)' }}>
                <LineChart id="c" />
              </div>
            </div>
          </div>
          <div className="flex min-h-0 flex-col" style={{ gap: '1em' }}>
            <div className="flex items-center" style={{ gap: '.9em', padding: '.9em', borderRadius: '.8em', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }}>
              <svg viewBox="0 0 36 36" style={{ width: '4.6em', height: '4.6em' }} className="-rotate-90 shrink-0">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="4" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#2341F5" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray={1} style={{ ['--rest' as string]: 0.13, strokeDashoffset: 1, animation: 'ringFill 6s ease-out infinite' }} />
              </svg>
              <div>
                <p className="font-semibold" style={{ fontSize: '1.5em' }}><CountUp to={87} suffix="%" /></p>
                <p style={{ fontSize: '.62em', color: 'rgba(255,255,255,.5)' }}>obiettivo trimestre</p>
              </div>
            </div>
            <div className="flex-1" style={{ padding: '.9em', borderRadius: '.8em', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)' }}>
              <p className="font-semibold" style={{ fontSize: '.8em', marginBottom: '.7em' }}>Canali di acquisizione</p>
              <div className="flex flex-col" style={{ gap: '.75em' }}>
                {bars.map(([t, v, c], i) => (
                  <div key={t}>
                    <div className="flex justify-between" style={{ fontSize: '.62em', color: 'rgba(255,255,255,.6)', marginBottom: '.25em' }}>
                      <span>{t}</span>
                      <span className="font-mono">{v}%</span>
                    </div>
                    <div className="overflow-hidden rounded-full" style={{ height: '.45em', background: 'rgba(255,255,255,.08)' }}>
                      <div className="h-full origin-left rounded-full" style={{ width: `${v}%`, background: c, transform: 'scaleX(0)', animation: `growX 6s ease-out ${i * 0.2}s infinite` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Win>
    </Mock>
  )
}

/* ——— 2 · Siti web: pagina che scorre + punteggi ——— */
export function WebMock() {
  return (
    <Mock>
      <Win url="latuaattivita.it">
        <div className="absolute inset-x-0 top-0" style={{ animation: 'pageScroll 12s ease-in-out infinite' }}>
          <div className="relative overflow-hidden" style={{ height: '17em', background: 'linear-gradient(135deg,#2341F5,#5670FF 60%,#8C9CFF)' }}>
            <div style={{ padding: '2.2em 2em' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: '2em' }}>
                <b className="text-white" style={{ fontSize: '.95em' }}>Brand</b>
                <div className="flex" style={{ gap: '1.1em' }}>
                  {[0, 1, 2].map((i) => <i key={i} className="rounded-full bg-white/50" style={{ width: '2.4em', height: '.4em' }} />)}
                </div>
              </div>
              <p className="font-bold leading-[1.02] text-white" style={{ fontSize: '2.7em', maxWidth: '10em' }}>Il tuo business, online.</p>
              <div className="flex" style={{ gap: '.6em', marginTop: '1.2em' }}>
                <span className="rounded-full bg-white font-semibold text-[#2341F5]" style={{ padding: '.5em 1.3em', fontSize: '.8em' }}>Richiedi preventivo</span>
                <span className="rounded-full border border-white/50 text-white" style={{ padding: '.5em 1.3em', fontSize: '.8em' }}>Scopri</span>
              </div>
            </div>
            <div className="absolute rounded-full bg-white/15" style={{ right: '-4em', top: '-3em', width: '16em', height: '16em' }} />
            <div className="absolute rounded-full bg-white/20" style={{ right: '3em', bottom: '-5em', width: '10em', height: '10em' }} />
          </div>
          <div className="grid grid-cols-3" style={{ gap: '.9em', padding: '1.6em 1.6em .8em' }}>
            {['#FFE3D6', '#DDE4FF', '#DFF5E8'].map((c, i) => (
              <div key={c} style={{ borderRadius: '.9em', background: c, height: '8.4em', padding: '1em' }}>
                <i className="block rounded-full" style={{ width: '2em', height: '2em', background: ['#FF5A2C', '#2341F5', '#2FB26E'][i] }} />
                <i className="block rounded bg-black/20" style={{ width: '70%', height: '.5em', marginTop: '1.4em' }} />
                <i className="block rounded bg-black/10" style={{ width: '90%', height: '.4em', marginTop: '.5em' }} />
                <i className="block rounded bg-black/10" style={{ width: '55%', height: '.4em', marginTop: '.4em' }} />
              </div>
            ))}
          </div>
          <div style={{ padding: '.8em 1.6em' }}>
            <div className="grid grid-cols-[1.2fr_1fr]" style={{ gap: '1.2em' }}>
              <div style={{ height: '10em', borderRadius: '.9em', background: 'linear-gradient(135deg,#0A0E1A,#1c2547)' }} />
              <div>
                <i className="block rounded bg-black/70" style={{ width: '80%', height: '.9em' }} />
                <i className="mt-2 block rounded bg-black/15" style={{ width: '95%', height: '.45em', marginTop: '.8em' }} />
                <i className="block rounded bg-black/15" style={{ width: '85%', height: '.45em', marginTop: '.5em' }} />
                <i className="block rounded bg-black/15" style={{ width: '60%', height: '.45em', marginTop: '.5em' }} />
                <span className="inline-block rounded-full bg-[#0A0E1A] text-white" style={{ padding: '.45em 1.1em', fontSize: '.75em', marginTop: '1.2em' }}>Contattaci</span>
              </div>
            </div>
          </div>
          <div style={{ height: '8em' }} />
        </div>

        {/* punteggi tipo Lighthouse */}
        <div
          className="absolute flex bg-white/95 backdrop-blur"
          style={{ right: '1.2em', bottom: '1.2em', gap: '1em', padding: '.9em 1.2em .5em', borderRadius: '1em', boxShadow: '0 1.2em 3em -1em rgba(0,0,0,.4)', animation: 'floatY 5s ease-in-out infinite' }}
        >
          <Ring value={100} label="Velocità" color="#1FB26B" />
          <Ring value={100} label="SEO" color="#1FB26B" />
          <Ring value={98} label="A11y" color="#1FB26B" />
        </div>
        {/* cursore */}
        <svg viewBox="0 0 24 24" className="absolute" style={{ left: '42%', top: '38%', width: '2em', height: '2em', animation: 'cursorMove 7s ease-in-out infinite' }}>
          <path d="M4 3l16 7-7 2-2 7z" fill="#0A0E1A" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </Win>
    </Mock>
  )
}

/* ——— 3 · Software ERP: gestionale ——— */
export function ErpMock({ accent = '#E7B04B' }: { accent?: string }) {
  const rows: [string, string, string, string][] = [
    ['#2041', 'Enoteca Rossi', 'Spedito', '#7BD3A3'],
    ['#2042', 'Ristorante Alba', 'In preparazione', '#FF8A5C'],
    ['#2043', 'Distribuzione Sud', 'Confermato', '#9CA3FF'],
    ['#2044', 'Bar Centrale', 'Bozza', 'rgba(255,255,255,.3)'],
    ['#2045', 'Hotel Marina', 'Consegnato', '#7BD3A3'],
  ]
  return (
    <Mock>
      <Win url="gestionale · ordini" dark>
        <div className="flex h-full">
          <div className="flex flex-col" style={{ width: '22%', gap: '.4em', padding: '1em', borderRight: '1px solid rgba(255,255,255,.08)' }}>
            <b style={{ fontSize: '.9em', marginBottom: '.7em' }}>◆ Gestionale</b>
            {['Magazzino', 'Ordini', 'Clienti', 'Provvigioni', 'Report'].map((t, i) => (
              <span key={t} className="rounded-md font-mono" style={{ padding: '.55em .7em', fontSize: '.7em', background: i === 1 ? accent : 'transparent', color: i === 1 ? '#000' : 'rgba(255,255,255,.55)' }}>{t}</span>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: '.9em', padding: '1em' }}>
            <div className="grid grid-cols-3" style={{ gap: '.7em' }}>
              {[['Giacenza', 4820, ''], ['Ordini aperti', 37, ''], ['Consegne', 128, '']].map(([t, v], i) => (
                <div key={t as string} style={{ padding: '.8em', borderRadius: '.7em', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }}>
                  <p className="font-mono uppercase" style={{ fontSize: '.55em', color: 'rgba(255,255,255,.45)', letterSpacing: '.1em' }}>{t}</p>
                  <p className="font-semibold" style={{ fontSize: '1.4em' }}><CountUp to={v as number} /></p>
                  <div style={{ height: '1.6em', marginTop: '.3em' }}>
                    <svg viewBox="0 0 80 24" className="h-full w-full" preserveAspectRatio="none" fill="none">
                      <path d={['M0 18 L16 14 L32 16 L48 8 L64 10 L80 3', 'M0 20 L16 17 L32 12 L48 13 L64 6 L80 8', 'M0 12 L16 16 L32 9 L48 12 L64 5 L80 7'][i]} stroke={i === 1 ? accent : '#fff'} strokeOpacity={i === 1 ? 1 : 0.55} strokeWidth="1.6" pathLength={1} vectorEffect="non-scaling-stroke" style={draw(6, i * 0.3)} />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex-1 overflow-hidden" style={{ borderRadius: '.7em', border: '1px solid rgba(255,255,255,.08)' }}>
              {rows.map(([id, who, st, c], i) => (
                <div key={id} className="flex items-center" style={{ gap: '1em', padding: '.7em .9em', borderBottom: i < rows.length - 1 ? '1px solid rgba(255,255,255,.06)' : 'none', animation: `slideRow 7s ${i * 0.25}s infinite`, fontSize: '.78em' }}>
                  <span className="font-mono" style={{ color: 'rgba(255,255,255,.4)', width: '3.2em' }}>{id}</span>
                  <span className="flex-1 truncate">{who}</span>
                  <span className="rounded-full font-mono text-black" style={{ padding: '.2em .8em', fontSize: '.8em', background: c }}>{st}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Win>
    </Mock>
  )
}

/* ——— 4 · Marketing & automazione: funnel + workflow + post ——— */
export function MarketingMock() {
  const funnel: [string, number, number][] = [
    ['Visite', 100, 18420],
    ['Lead', 62, 2310],
    ['Preventivi', 38, 640],
    ['Clienti', 21, 212],
  ]
  return (
    <Mock>
      <div className="grid h-full" style={{ gridTemplateColumns: '1fr 1.1fr', gap: '1em' }}>
        <div className="flex flex-col" style={{ gap: '1em' }}>
          <div className="flex-1 bg-white" style={{ padding: '1em', borderRadius: '1em', boxShadow: '0 2em 4em -2em rgba(0,0,0,.4)' }}>
            <p className="font-semibold text-[#0a0e1a]" style={{ fontSize: '.85em', marginBottom: '.8em' }}>Funnel di acquisizione</p>
            <div className="flex flex-col" style={{ gap: '.55em' }}>
              {funnel.map(([t, w, n], i) => (
                <div key={t} className="flex items-center" style={{ gap: '.7em' }}>
                  <span className="w-[4.6em] shrink-0 text-[#0a0e1a]/60" style={{ fontSize: '.66em' }}>{t}</span>
                  <div className="flex-1">
                    <div className="origin-left rounded-full" style={{ width: `${w}%`, height: '1.05em', background: ['#2341F5', '#4C65FF', '#7C8DFF', '#FF5A2C'][i], transform: 'scaleX(0)', animation: `growX 6s ease-out ${i * 0.18}s infinite` }} />
                  </div>
                  <span className="w-[3.6em] text-right font-mono text-[#0a0e1a]" style={{ fontSize: '.66em' }}><CountUp to={n} /></span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative bg-[#0a0e1a] text-white" style={{ padding: '1em', borderRadius: '1em', height: '45%' }}>
            <p className="font-semibold" style={{ fontSize: '.85em' }}>Automazione</p>
            <div className="relative" style={{ height: 'calc(100% - 1.6em)' }}>
              <svg viewBox="0 0 220 70" className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="xMidYMid meet">
                <path id="wf" d="M28 35 C60 35 60 35 92 35 S124 35 158 35 S186 35 196 35" stroke="rgba(255,255,255,.25)" strokeWidth="1.5" strokeDasharray="3 3" />
                {[28, 110, 196].map((x, i) => (
                  <g key={x}>
                    <circle cx={x} cy="35" r="13" fill={['#2341F5', '#FF5A2C', '#1FB26B'][i]} />
                    <circle cx={x} cy="35" r="13" fill="none" stroke={['#2341F5', '#FF5A2C', '#1FB26B'][i]} style={{ transformOrigin: `${x}px 35px`, animation: `ping2 3s ${i * 0.6}s infinite` }} />
                  </g>
                ))}
                <text x="28" y="39" fontSize="9" textAnchor="middle" fill="#fff">✉</text>
                <text x="110" y="39" fontSize="9" textAnchor="middle" fill="#fff">AI</text>
                <text x="196" y="39" fontSize="9" textAnchor="middle" fill="#fff">✓</text>
              </svg>
              <i className="absolute rounded-full bg-white" style={{ width: '.7em', height: '.7em', top: 'calc(50% - .35em)', offsetPath: 'path("M0 0 L180 0")', animation: 'travel 3s linear infinite', left: '12%' }} />
            </div>
          </div>
        </div>
        <div className="flex flex-col" style={{ gap: '1em' }}>
          {[
            { t: 'Nuovo lead qualificato', s: 'Risposta inviata in 12 s', c: '#2341F5', ic: '↗' },
            { t: 'Post programmato', s: 'Giovedì · 18:30', c: '#FF5A2C', ic: '◧' },
            { t: 'Campagna ottimizzata', s: 'Costo per lead −31%', c: '#1FB26B', ic: '€' },
          ].map((c, i) => (
            <div key={c.t} className="flex items-center bg-white" style={{ gap: '.9em', padding: '1em', borderRadius: '1em', boxShadow: '0 1.6em 3em -1.6em rgba(0,0,0,.4)', animation: `popIn 7s ${i * 0.5}s infinite` }}>
              <span className="flex shrink-0 items-center justify-center rounded-xl font-bold text-white" style={{ width: '2.8em', height: '2.8em', background: c.c }}>{c.ic}</span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#0a0e1a]" style={{ fontSize: '.85em' }}>{c.t}</p>
                <p className="text-[#0a0e1a]/55" style={{ fontSize: '.68em' }}>{c.s}</p>
              </div>
            </div>
          ))}
          <div className="flex flex-1 items-end bg-white" style={{ gap: '.45em', padding: '1em', borderRadius: '1em' }}>
            {[30, 48, 40, 62, 54, 78, 92].map((h, i) => (
              <div key={i} className="flex-1 origin-bottom rounded-t" style={{ height: `${h}%`, background: i === 6 ? '#FF5A2C' : '#2341F5', opacity: i === 6 ? 1 : 0.35 + i * 0.09, transform: 'scaleY(0)', animation: `growY 6s ease-out ${i * 0.1}s infinite` }} />
            ))}
          </div>
        </div>
      </div>
    </Mock>
  )
}

/* ——— Life OS: il sistema personale (nessun dato finanziario, nessun nome) ——— */
export function LifeOSMock() {
  const cards: [string, string, string, string, number, string][] = [
    ['Focus oggi', 'h', '#FFD9CC', '#C2562E', 6.2, 'sessioni profonde'],
    ['Abitudini', '/14', '#DAD3F6', '#5B49C9', 12, 'completate oggi'],
    ['Progetti attivi', '', '#D7EBDC', '#2F8F57', 18, 'in corso'],
    ['Serie', ' gg', '#FBF1B8', '#9A7B00', 214, 'giorni di costanza'],
  ]
  const week = [48, 72, 60, 88, 70, 96, 64]
  return (
    <Mock>
      <div className="flex h-full overflow-hidden bg-[#F6F3EC] text-[#1a1a1a]" style={{ borderRadius: '1.1em', boxShadow: '0 3em 6em -2.5em rgba(0,0,0,.5)' }}>
        <div className="flex flex-col items-center" style={{ width: '9%', gap: '.9em', padding: '1em 0', background: '#EFEBE1' }}>
          <span className="rounded-full bg-[#1a1a1a]" style={{ width: '1.6em', height: '.9em' }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className="block rounded-lg" style={{ width: '1.7em', height: '1.7em', background: i === 0 ? '#1a1a1a' : 'rgba(0,0,0,.12)' }} />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col" style={{ gap: '.9em', padding: '1.2em' }}>
          <div>
            <p className="font-serif" style={{ fontSize: '2em', lineHeight: 1 }}>Buongiorno 👋</p>
            <p style={{ fontSize: '.7em', color: 'rgba(0,0,0,.5)', marginTop: '.3em' }}>Il tuo sistema, in un colpo d’occhio.</p>
          </div>
          <div className="grid grid-cols-4" style={{ gap: '.7em' }}>
            {cards.map(([t, suf, bg, fg, v, sub], i) => (
              <div key={t} style={{ background: bg, borderRadius: '1em', padding: '.9em', animation: `popIn 7s ${i * 0.2}s infinite` }}>
                <p style={{ fontSize: '.62em', color: fg, fontWeight: 600 }}>{t}</p>
                <p className="font-serif" style={{ fontSize: '1.9em', lineHeight: 1.05, marginTop: '.15em' }}>
                  <CountUp to={v} decimals={v % 1 ? 1 : 0} suffix={suf} />
                </p>
                <p style={{ fontSize: '.55em', color: 'rgba(0,0,0,.45)' }}>{sub}</p>
              </div>
            ))}
          </div>
          <div className="grid min-h-0 flex-1" style={{ gridTemplateColumns: '1.3fr 1fr', gap: '.8em' }}>
            <div className="flex flex-col" style={{ borderRadius: '1em', padding: '1em', background: 'linear-gradient(120deg,#FBF1D2,#FFE2EA 60%,#E3EEDC)' }}>
              <p className="font-serif" style={{ fontSize: '1.1em' }}>Insight di oggi</p>
              <div className="flex flex-1 flex-col justify-center" style={{ gap: '.5em', marginTop: '.5em' }}>
                {['Hai chiuso 9 attività prima di pranzo: ottimo ritmo', 'Il momento migliore per i task creativi è il mattino', 'Settimana in crescita del 12% sul focus'].map((t, i) => (
                  <div key={t} className="bg-white/70" style={{ borderRadius: '.7em', padding: '.5em .8em', fontSize: '.62em', animation: `slideRow 7s ${0.6 + i * 0.4}s infinite` }}>✦ {t}</div>
                ))}
              </div>
            </div>
            <div className="flex flex-col bg-white" style={{ borderRadius: '1em', padding: '1em' }}>
              <p className="font-semibold" style={{ fontSize: '.75em' }}>Focus settimanale</p>
              <div className="flex flex-1 items-end" style={{ gap: '.5em', marginTop: '.5em' }}>
                {week.map((h, i) => (
                  <div key={i} className="flex-1 origin-bottom rounded-t-md" style={{ height: `${h}%`, background: i === 5 ? '#C2562E' : '#E8C9BD', transform: 'scaleY(0)', animation: `growY 6s ease-out ${i * 0.1}s infinite` }} />
                ))}
              </div>
              <div className="flex justify-between font-mono" style={{ fontSize: '.5em', color: 'rgba(0,0,0,.4)', marginTop: '.4em' }}>
                {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Mock>
  )
}

/* ——— WorkHub: social + ticket autonomi + task del cliente + knowledge ——— */
export function WorkHubMock() {
  const tickets: [string, string, boolean][] = [
    ['Modifica orari sul sito', 'Risolto dall’AI', true],
    ['Nuovo banner promo', 'In lavorazione', false],
    ['Aggiornare il menu', 'Risolto dall’AI', true],
  ]
  return (
    <Mock>
      <Win url="workhub · progetto cliente" dark>
        <div className="flex h-full flex-col" style={{ gap: '.8em', padding: '.9em' }}>
          <div className="flex" style={{ gap: '.5em' }}>
            {['Social', 'Ticket', 'Task', 'Knowledge'].map((t, i) => (
              <span key={t} className="rounded-full font-mono" style={{ padding: '.3em .9em', fontSize: '.62em', background: i === 1 ? '#FF5A2C' : 'rgba(255,255,255,.07)', color: i === 1 ? '#000' : 'rgba(255,255,255,.6)' }}>{t}</span>
            ))}
            <span className="ml-auto flex items-center font-mono" style={{ gap: '.4em', fontSize: '.58em', color: '#7BD3A3' }}>
              <i className="rounded-full bg-[#7BD3A3]" style={{ width: '.5em', height: '.5em', animation: 'ping2 2s infinite' }} /> agente attivo
            </span>
          </div>
          <div className="grid min-h-0 flex-1" style={{ gridTemplateColumns: '1.1fr 1fr 1.15fr', gap: '.8em' }}>
            {/* ticket */}
            <div style={{ borderRadius: '.8em', padding: '.8em', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }}>
              <p className="font-semibold" style={{ fontSize: '.72em', marginBottom: '.6em' }}>Ticket in arrivo</p>
              <div className="flex flex-col" style={{ gap: '.5em' }}>
                {tickets.map(([t, s, ok], i) => (
                  <div key={t} style={{ borderRadius: '.6em', padding: '.55em .7em', background: 'rgba(255,255,255,.05)', animation: `slideRow 8s ${i * 0.5}s infinite` }}>
                    <p style={{ fontSize: '.62em' }}>{t}</p>
                    <p className="flex items-center font-mono" style={{ gap: '.4em', fontSize: '.52em', marginTop: '.25em', color: ok ? '#7BD3A3' : '#E7B04B' }}>
                      {ok ? (
                        <svg viewBox="0 0 12 12" style={{ width: '1em', height: '1em' }} fill="none"><path d="M2 6.5l2.6 2.6L10 3.4" stroke="currentColor" strokeWidth="1.6" pathLength={1} strokeDasharray={1} style={{ strokeDashoffset: 1, animation: `tickOn 8s ${i * 0.5}s infinite` }} /></svg>
                      ) : <i className="rounded-full bg-current" style={{ width: '.6em', height: '.6em', animation: 'ping2 2s infinite' }} />}
                      {s}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            {/* task cliente */}
            <div style={{ borderRadius: '.8em', padding: '.8em', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)' }}>
              <p className="font-semibold" style={{ fontSize: '.72em', marginBottom: '.6em' }}>Vista del cliente</p>
              <div className="flex flex-col" style={{ gap: '.8em' }}>
                {[['Sito web', 82, '#5670FF'], ['Contenuti social', 60, '#FF5A2C'], ['Campagna', 35, '#E7B04B']].map(([t, v, c], i) => (
                  <div key={t as string}>
                    <div className="flex justify-between" style={{ fontSize: '.58em', color: 'rgba(255,255,255,.65)', marginBottom: '.25em' }}>
                      <span>{t}</span><span className="font-mono">{v}%</span>
                    </div>
                    <div className="overflow-hidden rounded-full" style={{ height: '.45em', background: 'rgba(255,255,255,.1)' }}>
                      <div className="h-full origin-left rounded-full" style={{ width: `${v}%`, background: c as string, transform: 'scaleX(0)', animation: `growX 7s ease-out ${i * 0.25}s infinite` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7" style={{ gap: '.25em', marginTop: '1em' }}>
                {Array.from({ length: 14 }).map((_, i) => (
                  <i key={i} className="block rounded-[3px]" style={{ aspectRatio: '1', background: [2, 5, 9, 11].includes(i) ? '#FF5A2C' : 'rgba(255,255,255,.1)' }} />
                ))}
              </div>
            </div>
            {/* knowledge */}
            <div className="flex flex-col" style={{ borderRadius: '.8em', padding: '.8em', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', gap: '.5em' }}>
              <p className="font-semibold" style={{ fontSize: '.72em' }}>Knowledge del progetto</p>
              <div className="self-end rounded-xl rounded-br-sm bg-[#2341F5]" style={{ padding: '.5em .75em', fontSize: '.58em', maxWidth: '85%', animation: 'popIn 8s .6s infinite' }}>A che punto è il sito?</div>
              <div className="rounded-xl rounded-bl-sm bg-white/10" style={{ padding: '.5em .75em', fontSize: '.58em', maxWidth: '92%', animation: 'popIn 8s 1.6s infinite' }}>
                Online all’82%. Restano le pagine servizi e il modulo prenotazioni: consegna prevista venerdì.
              </div>
              <div className="mt-auto flex items-center rounded-full bg-white/8" style={{ padding: '.35em .8em', fontSize: '.55em', color: 'rgba(255,255,255,.5)' }}>
                <span className="overflow-hidden whitespace-nowrap border-r border-white/50" style={{ animation: 'typeW 6s steps(24) infinite' }}>Chiedi qualcosa…</span>
              </div>
            </div>
          </div>
        </div>
      </Win>
    </Mock>
  )
}

/* ——— Menu Veloci: menu QR su telefono ——— */
export function MenuMock() {
  const cells = Array.from({ length: 169 }, (_, i) => ((i * 7919 + (i >> 3) * 31) % 5) < 2)
  return (
    <Mock base={2.4}>
      <div className="flex h-full items-center justify-center">
        <div className="relative bg-[#f6f7f2]" style={{ height: '92%', aspectRatio: '9/17', borderRadius: '2.4em', border: '.5em solid #1d2538', padding: '1em', boxShadow: '0 3em 6em -2em rgba(0,0,0,.6)', animation: 'floatY 6s ease-in-out infinite' }}>
          <div className="mx-auto rounded-full bg-[#1d2538]" style={{ width: '4em', height: '.5em', marginBottom: '.8em' }} />
          <div className="mx-auto grid rounded-md bg-white ring-1 ring-black/10" style={{ width: '60%', gridTemplateColumns: 'repeat(13,1fr)', gap: '1px', padding: '.5em' }}>
            {cells.map((c, i) => <span key={i} className="aspect-square" style={{ background: c ? '#0E1322' : 'transparent' }} />)}
          </div>
          <p className="text-center font-mono uppercase text-[#0E1322]/50" style={{ fontSize: '.5em', letterSpacing: '.2em', marginTop: '.8em' }}>Scansiona il menu</p>
          <div className="flex flex-col" style={{ gap: '.5em', marginTop: '.8em' }}>
            {['Margherita', 'Tagliere', 'Tiramisù', 'Caffè'].map((t, i) => (
              <div key={t} className="flex items-center justify-between rounded-md bg-white text-[#0E1322] ring-1 ring-black/5" style={{ padding: '.5em .7em', fontSize: '.62em', animation: `slideRow 7s ${i * 0.3}s infinite` }}>
                <span>{t}</span><i className="rounded-full bg-[#3DDC97]" style={{ width: '.6em', height: '.6em' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Mock>
  )
}

/* ——— Copertina tipografica per i progetti senza anteprima ——— */
export function TypoCover({ name, kicker, bg, fg, accent }: { name: string; kicker: string; bg: string; fg: string; accent: string }) {
  return (
    <Mock base={3}>
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden" style={{ background: bg, color: fg, padding: '2.4em' }}>
        <div className="absolute rounded-full" style={{ right: '-6em', top: '-6em', width: '22em', height: '22em', background: accent, opacity: 0.22, filter: 'blur(2px)', animation: 'floatY 9s ease-in-out infinite' }} />
        <div className="absolute rounded-full" style={{ left: '-4em', bottom: '-8em', width: '16em', height: '16em', border: `1px solid ${accent}`, opacity: 0.5 }} />
        <div className="absolute rounded-full" style={{ left: '-1em', bottom: '-5em', width: '10em', height: '10em', border: `1px solid ${accent}`, opacity: 0.35 }} />
        <span className="relative font-mono uppercase" style={{ fontSize: '.62em', letterSpacing: '.22em', opacity: 0.7 }}>{kicker}</span>
        <p className="relative font-serif italic leading-[.95]" style={{ fontSize: '4.2em', maxWidth: '7em' }}>{name}</p>
      </div>
    </Mock>
  )
}
