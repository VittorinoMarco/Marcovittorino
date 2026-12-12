import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef } from 'react'
import { McpMock } from '@/components/mockups/McpMock'
import { FadeUp, RevealWords } from '@/components/ui/Reveal'
import { useGSAP } from '@/hooks/useGSAP'

gsap.registerPlugin(ScrollTrigger)

const NODES = ['ChatGPT · Claude', 'MCP', 'Life OS · ERP · WorkHub']

const POINTS = [
  ['Parli, lui agisce', 'Ordini, task, ticket e riepiloghi con una frase. Niente menu, niente schermate da cercare.'],
  ['Tu decidi i permessi', 'Cosa può leggere e cosa può modificare lo stabilisci tu, strumento per strumento.'],
  ['Il software resta tuo', 'L’AI è solo un’altra interfaccia: i dati e le regole restano nel tuo sistema.'],
]

export function Mcp() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const root = ref.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-mcp-mock]',
        { scale: 0.86, rotateX: 12, yPercent: 8, transformPerspective: 1400 },
        { scale: 1, rotateX: 0, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '[data-mcp-mock]', start: 'top 95%', end: 'top 35%', scrub: true } }
      )
      gsap.fromTo(
        '[data-node]',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.15, scrollTrigger: { trigger: '[data-nodes]', start: 'top 90%', once: true } }
      )
      gsap.fromTo('[data-link]', { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.out', stagger: 0.2, delay: 0.3, scrollTrigger: { trigger: '[data-nodes]', start: 'top 90%', once: true } })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} id="mcp" className="relative overflow-hidden bg-bg py-24 md:py-36">
      <div className="mx-auto max-w-[1500px] px-6 md:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="min-w-0">
            <div className="flex items-start gap-3">
              <span className="eyebrow text-accent">MCP</span>
              <span className="eyebrow text-ink/50">Software + AI</span>
            </div>
            <RevealWords
              as="h2"
              text="Il software che *non* apri più."
              className="display mt-6 text-[clamp(2.4rem,5.4vw,5rem)] leading-[0.98] text-ink"
            />
            <FadeUp className="mt-6 max-w-[34rem] text-[1.05rem] leading-relaxed text-muted">
              Collego Life OS, il gestionale di Spirito Alchemico e WorkHub a ChatGPT e Claude tramite MCP. Scrivi (o dici) cosa ti serve e l&apos;assistente lo fa, senza aprire il software.
              Lo stesso vale per il tuo gestionale.
            </FadeUp>
            <ul className="mt-9 space-y-5">
              {POINTS.map(([t, d], i) => (
                <FadeUp key={t} delay={i * 0.08}>
                  <li className="grid grid-cols-[2.2rem_1fr] gap-3">
                    <span className="font-mono text-sm text-accent">0{i + 1}</span>
                    <div>
                      <p className="font-semibold text-ink">{t}</p>
                      <p className="mt-0.5 text-[0.95rem] text-muted">{d}</p>
                    </div>
                  </li>
                </FadeUp>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <div data-mcp-mock className="relative mx-auto aspect-[4/3] w-full max-w-[760px] will-change-transform">
              <span className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] opacity-70 blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(35,65,245,0.28), transparent)' }} aria-hidden />
              <McpMock />
            </div>
            <div data-nodes className="mx-auto mt-8 flex max-w-[760px] items-center" aria-label="ChatGPT o Claude, tramite MCP, parlano con i tuoi software">
              {NODES.map((n, i) => (
                <div key={n} className="flex flex-1 items-center last:flex-none">
                  <span data-node className={`whitespace-nowrap rounded-full border px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] ${i === 1 ? 'border-accent bg-accent text-bg' : 'border-ink/20 text-ink/75'}`}>
                    {n}
                  </span>
                  {i < NODES.length - 1 ? <span data-link className="mx-2 h-px flex-1 origin-left bg-ink/25" aria-hidden /> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
