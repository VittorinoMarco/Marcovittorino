import { ErpMock, LifeOSMock, MenuMock, TypoCover, WorkHubMock } from '@/components/mockups/Mockups'
import { SaluMock } from '@/components/mockups/SaluMock'
import type { Project } from '@/data/projects'

function host(p: Project) {
  if (p.label) return p.label
  if (!p.url) return p.soon ? 'presto online' : 'progetto riservato'
  try {
    return new URL(p.url).hostname.replace(/^www\./, '')
  } catch {
    return p.url
  }
}

/** Anteprima di un progetto: screenshot reale in cornice browser, oppure mockup illustrativo. */
export function ProjectCover({ p, className = '', pan = true }: { p: Project; className?: string; pan?: boolean }) {
  if (p.image) {
    return (
      <div className={`group/cover flex h-full w-full flex-col overflow-hidden rounded-[0.9rem] border border-black/10 bg-white shadow-[0_30px_70px_-30px_rgba(0,0,0,0.55)] ${className}`}>
        <div className="flex shrink-0 items-center gap-1.5 border-b border-black/10 bg-[#f4f3ef] px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#FF5A2C]" />
          <span className="h-2 w-2 rounded-full bg-black/15" />
          <span className="h-2 w-2 rounded-full bg-black/15" />
          <span className="ml-3 flex-1 truncate rounded-full bg-black/[0.06] px-3 py-0.5 font-mono text-[0.62rem] text-black/45">{host(p)}</span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden bg-[#111]">
          <img
            src={p.image}
            alt={`Anteprima del sito ${p.title}`}
            loading="lazy"
            decoding="async"
            width={1200}
            height={1500}
            className={`absolute left-0 top-0 w-full will-change-transform ${
              pan
                ? 'translate-y-0 transition-transform duration-[5500ms] ease-[cubic-bezier(0.45,0,0.2,1)] group-hover/card:-translate-y-1/2 group-hover/cover:-translate-y-1/2'
                : ''
            }`}
          />
        </div>
      </div>
    )
  }
  const inner = (() => {
    switch (p.cover) {
      case 'erp':
        return <ErpMock />
      case 'lifeos':
        return <LifeOSMock />
      case 'workhub':
        return <WorkHubMock />
      case 'salu':
        return <SaluMock />
      case 'menu':
        return <MenuMock />
      case 'typo':
        return p.tone ? <TypoCover name={p.title} kicker={p.category} {...p.tone} /> : null
      default:
        return null
    }
  })()
  return <div className={`h-full w-full overflow-hidden rounded-[0.9rem] ${className}`}>{inner}</div>
}
