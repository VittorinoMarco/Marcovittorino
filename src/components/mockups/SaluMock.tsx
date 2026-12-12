import { AlarmClock, ArrowUp, Bell, CalendarDays, ChevronRight, Droplet, Footprints, Heart, HeartPulse, House, Link2, Moon, Plus, Sparkles, Sunrise, User, Volume2, Wind } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { CountUp, Mock } from '@/components/mockups/Mockups'

/**
 * Schermate dell'app "Salù" ricostruite in codice.
 * Tutti i dati (valori, orari, nome) sono inventati: nessun dato reale, nessuna ora dello screenshot.
 */

const BG = 'linear-gradient(155deg, #3a2431 0%, #2a2340 48%, #1f2347 100%)'
const SAGE = '#7FA58B'
const MUTE = 'rgba(255,255,255,.58)'
const CARD = 'rgba(255,255,255,.06)'

const TABS: [string, ReactNode][] = [
  ['Oggi', <House key="h" size="1.5em" fill="currentColor" strokeWidth={1.5} />],
  ['Sonno', <Moon key="m" size="1.5em" fill="currentColor" strokeWidth={1.5} />],
  ['Salute', <Heart key="s" size="1.5em" fill="currentColor" strokeWidth={1.5} />],
  ['Sveglia', <AlarmClock key="a" size="1.5em" strokeWidth={1.8} />],
  ['Connessioni', <Link2 key="c" size="1.5em" strokeWidth={1.8} />],
]

function TabBar({ active }: { active: string }) {
  return (
    <div
      className="absolute flex items-center justify-between"
      style={{ left: '.9em', right: '.9em', bottom: '1em', height: '3.7em', padding: '.35em', borderRadius: '2em', background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.18)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
    >
      {TABS.map(([label, icon]) => (
        <span
          key={label}
          className="flex flex-col items-center justify-center"
          style={{ flex: label === 'Connessioni' ? 1.45 : 1, height: '100%', borderRadius: '1.6em', background: label === active ? 'rgba(12,12,35,.5)' : 'transparent', gap: '.15em', fontSize: '.6em', fontWeight: 500 }}
        >
          <span style={{ fontSize: '1.65em', display: 'flex' }}>{icon}</span>
          {label}
        </span>
      ))}
    </div>
  )
}

function Chips({ items, active }: { items: string[]; active: string }) {
  return (
    <div className="flex" style={{ gap: '.55em', marginTop: '1.1em', overflow: 'hidden', whiteSpace: 'nowrap' }}>
      {items.map((t) => (
        <span
          key={t}
          style={{ padding: '.6em 1.1em', borderRadius: '2em', fontSize: '.85em', fontWeight: 500, background: t === active ? SAGE : 'rgba(255,255,255,.06)', color: t === active ? '#17201a' : 'rgba(255,255,255,.85)' }}
        >
          {t}
        </span>
      ))}
    </div>
  )
}

function Phone({ children, active, transform, z, delay = 0 }: { children: ReactNode; active: string; transform: string; z: number; delay?: number }) {
  return (
    <div className="absolute left-1/2 top-1/2" style={{ width: '16.2em', height: '35em', marginLeft: '-8.1em', marginTop: '-17.5em', transform, zIndex: z }}>
      <div style={{ width: '100%', height: '100%', animation: `floatY ${7 + delay}s ease-in-out ${delay}s infinite` }}>
        <div
          className="relative h-full w-full overflow-hidden text-white"
          style={{ borderRadius: '2.5em', border: '.26em solid #0b0911', background: BG, boxShadow: '0 3em 5em -2em rgba(0,0,0,.7), 0 0 0 .07em rgba(255,255,255,.16)', containerType: 'inline-size' }}
        >
          <div className="h-full w-full" style={{ fontSize: '4.3cqw', lineHeight: 1.2 }}>
            <i className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black" style={{ top: '.9em', width: '7em', height: '2em', zIndex: 5 }} />
            {children}
            <TabBar active={active} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── schermata: Oggi ── */
function ScreenToday() {
  return (
    <div style={{ padding: '3.6em 1.1em 0' }}>
      <div className="flex items-center" style={{ gap: '.7em' }}>
        <span className="flex items-center justify-center rounded-full" style={{ width: '2.5em', height: '2.5em', background: 'rgba(20,22,48,.7)' }}>
          <User size="1.2em" />
        </span>
        <span style={{ flex: 1, fontSize: '.95em', fontWeight: 600 }}>Buonanotte</span>
        <span className="flex items-center justify-center rounded-full" style={{ width: '2.5em', height: '2.5em', background: '#F2F0EB', color: '#1b1830' }}>
          <Moon size="1.2em" fill="currentColor" />
        </span>
        <Bell size="1.3em" style={{ opacity: 0.85 }} />
      </div>
      <h3 style={{ marginTop: '1em', fontSize: '2em', lineHeight: 1.08, fontWeight: 300, letterSpacing: '-.02em' }}>
        Com&apos;è andata
        <br />
        <b style={{ fontWeight: 700 }}>la tua notte</b>
      </h3>
      <p style={{ marginTop: '.65em', fontSize: '.74em', color: MUTE, lineHeight: 1.45 }}>Media degli ultimi 7 giorni: 7 h 22 min, orari di addormentamento piuttosto regolari.</p>

      <div style={{ marginTop: '1em', padding: '1em', borderRadius: '1.5em', background: CARD }}>
        <div className="flex items-center justify-between">
          <b style={{ fontSize: '1.1em' }}>Ultima notte</b>
          <span style={{ fontSize: '.62em', padding: '.5em 1em', borderRadius: '2em', background: 'rgba(255,255,255,.08)', color: 'rgba(255,255,255,.8)' }}>Dati completi</span>
        </div>
        <div className="flex items-center" style={{ marginTop: '.8em', gap: '.9em' }}>
          <div className="relative" style={{ width: '7.6em', height: '7.6em', flex: 'none' }}>
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="11" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#D9C5F5"
                strokeWidth="11"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                style={{ animation: 'ringFill 6s ease-out infinite', ['--rest' as string]: 0.08 } as CSSProperties}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center" style={{ fontSize: '1.35em', fontWeight: 600 }}>
              7 h 18
            </span>
          </div>
          <div style={{ flex: 1, fontSize: '.8em' }}>
            <p style={{ color: MUTE, fontSize: '.8em' }}>Addormentamento</p>
            <p style={{ fontSize: '1.45em', fontWeight: 700, lineHeight: 1.1 }}>23:12</p>
            <p style={{ marginTop: '.5em', color: MUTE, fontSize: '.8em' }}>Risveglio</p>
            <p style={{ fontSize: '1.45em', fontWeight: 700, lineHeight: 1.1 }}>06:30</p>
            <p className="flex items-center" style={{ marginTop: '.6em', gap: '.3em', color: '#9BD0A9', fontSize: '.78em' }}>
              <ArrowUp size="1.1em" /> 12 min sopra obiettivo
            </p>
          </div>
        </div>
        <p style={{ marginTop: '.5em', fontSize: '.6em', color: MUTE }}>Fonte: Apple Watch</p>
      </div>

      <Chips items={['Oggi', 'Energia', 'Routine', 'Sync']} active="Oggi" />

      <div style={{ marginTop: '1em', padding: '.9em', borderRadius: '1.5em', background: CARD }}>
        {[
          [<Sunrise key="a" size="1.2em" />, 'Risveglio', '06:30'],
          [<Moon key="b" size="1.2em" />, 'Routine serale', '22:45'],
        ].map(([icon, t, v]) => (
          <div key={t as string} className="flex items-center" style={{ gap: '.8em', padding: '.35em 0' }}>
            <span className="flex items-center justify-center rounded-full" style={{ width: '2.5em', height: '2.5em', background: '#2d3d35' }}>
              {icon}
            </span>
            <span>
              <p style={{ fontSize: '.85em' }}>{t}</p>
              <p style={{ fontSize: '1.3em', fontWeight: 700 }}>{v}</p>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── schermata: Salute ── */
type Metric = { icon: ReactNode; label: string; to: number; dec?: number; unit: string; meta: string; bg: string }
const METRICS: Metric[] = [
  { icon: <Heart size="1.6em" strokeWidth={1.6} style={{ animation: 'heartbeat 1.2s ease-in-out infinite' }} />, label: 'Frequenza cardiaca', to: 64, unit: 'bpm', meta: 'oggi 07:42 · Apple Watch', bg: '#34305a' },
  { icon: <HeartPulse size="1.6em" strokeWidth={1.6} />, label: 'Frequenza a riposo', to: 58, unit: 'bpm', meta: 'ieri 22:15 · Apple Watch', bg: '#34305a' },
  { icon: <HeartPulse size="1.6em" strokeWidth={1.6} />, label: 'Variabilità cardiaca', to: 62, unit: 'ms', meta: 'ieri 21:40 · Apple Watch', bg: '#2e3b36' },
  { icon: <Footprints size="1.6em" strokeWidth={1.6} />, label: 'FC media camminata', to: 104, unit: 'bpm', meta: 'ieri 17:10 · Apple Watch', bg: '#34305a' },
  { icon: <Wind size="1.6em" strokeWidth={1.6} />, label: 'Frequenza respiratoria', to: 14, unit: 'resp/min', meta: 'ieri 10:24 · Apple Watch', bg: '#263552' },
  { icon: <Droplet size="1.6em" strokeWidth={1.6} />, label: 'Saturazione', to: 97, unit: '%', meta: 'ieri 10:48 · Apple Watch', bg: '#263552' },
]

function ScreenHealth() {
  return (
    <div style={{ padding: '3.6em 1.1em 0' }}>
      <h3 style={{ marginTop: '.9em', fontSize: '2.2em', fontWeight: 700, letterSpacing: '-.02em' }}>Salute</h3>
      <Chips items={['Tutto', 'Cuore', 'Respiro', 'Movimento']} active="Tutto" />
      <div className="grid grid-cols-2" style={{ marginTop: '1em', gap: '.7em' }}>
        {METRICS.map((m, i) => (
          <div key={m.label} style={{ padding: '.9em', borderRadius: '1.5em', background: m.bg, animation: `popIn 9s ease-out ${i * 0.15}s infinite` }}>
            <div className="flex items-center justify-between">
              {m.icon}
              <span className="flex items-center justify-center rounded-full" style={{ width: '2.2em', height: '2.2em', background: 'rgba(0,0,0,.25)' }}>
                <ChevronRight size="1.1em" />
              </span>
            </div>
            <p style={{ marginTop: '1.4em', fontSize: '.8em', lineHeight: 1.2, minHeight: '2.4em', color: 'rgba(255,255,255,.88)' }}>{m.label}</p>
            <p style={{ fontSize: '1.7em', fontWeight: 700, lineHeight: 1.1 }}>
              <CountUp to={m.to} duration={1500} />
              <span style={{ fontSize: '.5em', fontWeight: 500, marginLeft: '.25em' }}>{m.unit}</span>
            </p>
            <p style={{ marginTop: '.3em', fontSize: '.55em', color: MUTE, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.meta}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── schermata: Sveglia ── */
function Toggle({ on = true }: { on?: boolean }) {
  return (
    <span className="relative inline-block" style={{ width: '3.4em', height: '2em', borderRadius: '2em', background: on ? '#6f9279' : 'rgba(255,255,255,.18)', border: '1px solid rgba(255,255,255,.18)' }}>
      <i className="absolute rounded-full bg-white" style={{ top: '.2em', left: on ? '1.6em' : '.2em', width: '1.5em', height: '1.5em' }} />
    </span>
  )
}

function ScreenAlarm() {
  return (
    <div style={{ padding: '3.6em 1.1em 0' }}>
      <div className="flex items-start justify-between" style={{ marginTop: '.8em' }}>
        <h3 style={{ fontSize: '2em', lineHeight: 1.08, fontWeight: 300, letterSpacing: '-.02em' }}>
          Le tue
          <br />
          <b style={{ fontWeight: 700 }}>sveglie</b>
        </h3>
        <span className="flex items-center justify-center rounded-full" style={{ width: '2.8em', height: '2.8em', background: '#F2F0EB', color: '#1b1830' }}>
          <Plus size="1.4em" />
        </span>
      </div>
      <p style={{ marginTop: '.7em', fontSize: '.74em', color: MUTE, lineHeight: 1.45 }}>Suonano e insistono finché non le spegni da Salù. Così, quando le spegni, sei già sveglio.</p>

      <div className="relative overflow-hidden" style={{ marginTop: '1em', padding: '1em', borderRadius: '1.5em', background: 'rgba(255,255,255,.06)' }}>
        <i className="absolute" style={{ right: '-3em', top: '-3em', width: '11em', height: '11em', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(176,120,130,.6), transparent)' }} />
        <p className="relative" style={{ fontSize: '.8em', color: MUTE }}>Prossima sveglia</p>
        <p className="relative" style={{ fontSize: '4em', fontWeight: 200, letterSpacing: '-.03em', lineHeight: 1.05 }}>07:00</p>
        <p className="relative" style={{ fontSize: '.78em', fontWeight: 500 }}>Sveglia · lunedì · tra 7 h 40 min</p>
        <div className="relative flex" style={{ marginTop: '.7em', gap: '.4em', whiteSpace: 'nowrap' }}>
          {[
            [<CalendarDays key="a" size="1.1em" />, 'Lun – Ven'],
            [<Volume2 key="b" size="1.1em" />, 'Classica'],
          ].map(([i, t]) => (
            <span key={t as string} className="flex items-center" style={{ gap: '.4em', padding: '.5em .9em', borderRadius: '2em', fontSize: '.62em', background: 'rgba(255,255,255,.08)' }}>
              {i}
              {t}
            </span>
          ))}
        </div>
      </div>

      {[
        ['07:00', 'Sveglia · Lun – Ven', 'ogni 1 min'],
        ['07:20', 'Sveglia · Lun – Ven', 'Alba · ogni 2 min'],
      ].map(([t, a, b]) => (
        <div key={t} className="flex items-center justify-between" style={{ marginTop: '.7em', padding: '.9em 1em', borderRadius: '1.5em', background: 'rgba(255,255,255,.05)' }}>
          <span>
            <p style={{ fontSize: '2em', fontWeight: 300, lineHeight: 1.05 }}>{t}</p>
            <p style={{ fontSize: '.72em', fontWeight: 500 }}>{a}</p>
            <p style={{ fontSize: '.6em', color: MUTE }}>{b}</p>
          </span>
          <Toggle />
        </div>
      ))}
    </div>
  )
}

/** Tre schermate di Salù a ventaglio + l'analisi AI che arriva via MCP. */
export function SaluMock() {
  return (
    <Mock base={1.85}>
      <div className="relative h-full w-full">
        <i className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ width: '70%', height: '90%', background: 'radial-gradient(closest-side, rgba(124,92,170,.45), transparent)', filter: 'blur(1.5em)' }} />
        <Phone active="Salute" transform="translateX(-84%) rotate(-8deg) scale(.86)" z={1} delay={0.6}>
          <ScreenHealth />
        </Phone>
        <Phone active="Sveglia" transform="translateX(84%) rotate(8deg) scale(.86)" z={2} delay={1.2}>
          <ScreenAlarm />
        </Phone>
        <Phone active="Oggi" transform="translateY(-1%)" z={3}>
          <ScreenToday />
        </Phone>

        {/* analisi AI */}
        <div
          className="absolute text-white"
          style={{ right: '1%', bottom: '5%', width: '21em', zIndex: 9, padding: '1em 1.1em', borderRadius: '1.4em', background: 'rgba(16,14,32,.82)', border: '1px solid rgba(255,255,255,.18)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', boxShadow: '0 2em 4em -1.5em rgba(0,0,0,.6)', animation: 'popIn 10s ease-out infinite' }}
        >
          <div className="flex items-center" style={{ gap: '.6em' }}>
            <span className="flex items-center justify-center rounded-full" style={{ width: '2em', height: '2em', background: 'linear-gradient(135deg,#9D7BFF,#5670FF)' }}>
              <Sparkles size="1.1em" />
            </span>
            <b style={{ fontSize: '.95em' }}>Analisi del sonno</b>
            <span className="ml-auto font-mono" style={{ fontSize: '.62em', color: 'rgba(255,255,255,.55)' }}>Claude · ChatGPT</span>
          </div>
          {['Sonno profondo +9% quando ceni prima delle 21', 'HRV in crescita da 5 giorni', 'Suggerito: sveglia alle 07:00'].map((t, i) => (
            <p key={t} className="flex items-center" style={{ marginTop: '.55em', gap: '.5em', fontSize: '.78em', color: 'rgba(255,255,255,.85)', animation: `slideRow 10s ease-out ${i * 0.25}s infinite` }}>
              <i className="rounded-full" style={{ width: '.45em', height: '.45em', background: i === 2 ? '#FF5A2C' : '#7F93FF', flex: 'none' }} />
              {t}
            </p>
          ))}
        </div>
      </div>
    </Mock>
  )
}
