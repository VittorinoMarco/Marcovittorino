import { Check, Send, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Mock } from '@/components/mockups/Mockups'

/**
 * Conversazione illustrativa: un assistente AI (ChatGPT o Claude) usa Life OS, il gestionale e WorkHub
 * tramite MCP. Nomi, numeri e testi sono inventati.
 */

const SERVERS = ['Life OS', 'ERP', 'WorkHub'] as const
type Server = (typeof SERVERS)[number]

const SCENES: { server: Server; user: string; tool: string; args: string; result: string[] }[] = [
  {
    server: 'ERP',
    user: 'Registra un ordine di 12 bottiglie per il Ristorante Marea, con fattura.',
    tool: 'erp.crea_ordine',
    args: '{ cliente: "Ristorante Marea", bottiglie: 12, fattura: true }',
    result: ['Ordine #2051 creato', 'Proforma generata', 'Magazzino −12 bottiglie'],
  },
  {
    server: 'Life OS',
    user: 'Com’è andata la mia giornata?',
    tool: 'lifeos.riepilogo_giorno',
    args: '{ data: "oggi" }',
    result: ['Focus 3,5 h · Abitudini 4 su 6', 'Acqua 1,4 L', '2 task in scadenza stasera'],
  },
  {
    server: 'WorkHub',
    user: 'Un cliente vuole cambiare l’orario di apertura sul sito.',
    tool: 'workhub.risolvi_ticket',
    args: '{ ticket: 118, azione: "aggiorna_sito" }',
    result: ['Orario aggiornato sul sito', 'Ticket #118 chiuso', 'Cliente avvisato'],
  },
]

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function McpMock() {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(0)
  const [live, setLive] = useState(false)
  const still = reduced()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setLive(e?.isIntersecting ?? false), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!live || still) return
    const id = window.setInterval(() => setT((x) => x + 1), 1250)
    return () => window.clearInterval(id)
  }, [live, still])

  const sceneIdx = Math.floor(t / 7) % SCENES.length
  const phase = still ? 6 : t % 7
  const scene = SCENES[sceneIdx]!

  return (
    <Mock base={1.9}>
      <div ref={ref} className="flex h-full w-full flex-col overflow-hidden text-white" style={{ borderRadius: '1.2em', background: '#0b0f1a', border: '1px solid rgba(255,255,255,.1)', boxShadow: '0 3em 6em -2.5em rgba(0,0,0,.6)' }}>
        {/* barra */}
        <div className="flex items-center" style={{ gap: '.5em', padding: '.75em 1em', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
          <i className="rounded-full bg-[#FF5A2C]" style={{ width: '.6em', height: '.6em' }} />
          <i className="rounded-full bg-white/20" style={{ width: '.6em', height: '.6em' }} />
          <i className="rounded-full bg-white/20" style={{ width: '.6em', height: '.6em' }} />
          <span className="font-mono" style={{ marginLeft: '.7em', fontSize: '.75em', color: 'rgba(255,255,255,.5)' }}>assistente AI · MCP</span>
          <span className="ml-auto flex" style={{ gap: '.4em' }}>
            {SERVERS.map((s) => (
              <span
                key={s}
                className="font-mono"
                style={{ fontSize: '.68em', padding: '.3em .8em', borderRadius: '2em', transition: 'all .4s', background: s === scene.server && phase >= 1 ? '#5670FF' : 'rgba(255,255,255,.07)', color: s === scene.server && phase >= 1 ? '#fff' : 'rgba(255,255,255,.55)', animation: s === scene.server && phase === 1 ? 'toolPulse 1.2s ease-in-out infinite' : undefined }}
              >
                {s}
              </span>
            ))}
          </span>
        </div>

        {/* chat */}
        <div className="flex items-start" style={{ gap: '.7em', padding: '1.1em 1.1em 0' }}>
          <span className="flex flex-none items-center justify-center rounded-full" style={{ width: '2em', height: '2em', background: 'linear-gradient(135deg,#9D7BFF,#5670FF)' }}>
            <Sparkles size="1.1em" />
          </span>
          <p style={{ padding: '.7em 1em', borderRadius: '.3em 1.1em 1.1em 1.1em', background: 'rgba(255,255,255,.06)', fontSize: '.95em', color: 'rgba(255,255,255,.8)' }}>Sono collegato a Life OS, al gestionale e a WorkHub. Cosa ti serve?</p>
        </div>
        <div key={sceneIdx} className="flex min-h-0 flex-1 flex-col justify-end" style={{ gap: '.9em', padding: '1.1em' }}>
          <div className="self-end" style={{ maxWidth: '78%', padding: '.8em 1.1em', borderRadius: '1.1em 1.1em .3em 1.1em', background: '#5670FF', fontSize: '1em', animation: 'msgIn .5s ease-out both' }}>
            {scene.user}
          </div>

          {phase >= 1 ? (
            <div className="flex items-start" style={{ gap: '.7em', animation: 'msgIn .5s ease-out both' }}>
              <span className="flex flex-none items-center justify-center rounded-full" style={{ width: '2em', height: '2em', background: 'linear-gradient(135deg,#9D7BFF,#5670FF)' }}>
                <Sparkles size="1.1em" />
              </span>
              <div className="min-w-0 flex-1" style={{ display: 'grid', gap: '.6em' }}>
                <div className="font-mono" style={{ padding: '.7em .9em', borderRadius: '.9em', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', fontSize: '.8em', lineHeight: 1.5 }}>
                  <p className="flex items-center" style={{ gap: '.6em', color: '#9FB0FF' }}>
                    ▸ {scene.tool}
                    <span style={{ marginLeft: 'auto', color: phase >= 2 ? '#7BD3A3' : 'rgba(255,255,255,.45)' }}>{phase >= 2 ? '✓ 240 ms' : 'in corso…'}</span>
                  </p>
                  <p style={{ color: 'rgba(255,255,255,.5)', wordBreak: 'break-word' }}>{scene.args}</p>
                </div>
                {phase >= 2 ? (
                  <div style={{ padding: '.8em 1em', borderRadius: '.9em', background: 'rgba(123,211,163,.08)', border: '1px solid rgba(123,211,163,.25)', animation: 'msgIn .5s ease-out both' }}>
                    {scene.result.map((r, i) => (
                      <p key={r} className="flex items-center" style={{ gap: '.6em', fontSize: '.92em', lineHeight: 1.6, animation: `msgIn .4s ease-out ${i * 0.12}s both` }}>
                        <Check size="1.1em" color="#7BD3A3" strokeWidth={3} />
                        {r}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {/* input */}
        <div className="flex items-center" style={{ gap: '.7em', margin: '0 1.1em 1.1em', padding: '.55em .6em .55em 1.1em', borderRadius: '2em', background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.1)' }}>
          <span style={{ flex: 1, fontSize: '.9em', color: 'rgba(255,255,255,.4)' }}>
            Scrivi cosa ti serve
            <i className="inline-block bg-white/60" style={{ width: '.1em', height: '1em', marginLeft: '.2em', verticalAlign: '-.15em', animation: 'caretBlink 1s steps(1) infinite' }} />
          </span>
          <span className="flex items-center justify-center rounded-full" style={{ width: '2em', height: '2em', background: '#5670FF' }}>
            <Send size="1em" />
          </span>
        </div>
      </div>
    </Mock>
  )
}
