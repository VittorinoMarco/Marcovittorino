import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { SITE } from '@/data/site'

export function CopyEmail({ className = '', showAddress = true }: { className?: string; showAddress?: boolean }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
    setDone(true)
    window.setTimeout(() => setDone(false), 1800)
  }
  return (
    <button
      type="button"
      onClick={copy}
      data-cursor={done ? 'Copiato' : 'Copia'}
      className={className}
      aria-label={`Copia l'indirizzo email ${SITE.email}`}
    >
      {showAddress ? <span className="font-medium">{SITE.email}</span> : null}
      <span className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-bg">
        {done ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        {done ? 'Copiato' : 'Copia'}
      </span>
    </button>
  )
}
