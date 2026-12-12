import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ArrowUpRight, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { IconGitHub, IconInstagram, IconLinkedIn } from '@/components/icons/SocialIcons'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { CopyEmail } from '@/components/ui/CopyEmail'
import { ShaderBackground } from '@/components/ui/ShaderBackground'
import { SITE } from '@/data/site'
import { useGSAP } from '@/hooks/useGSAP'
import { pageVariants } from '@/utils/animations'

/** Sostituisci con l'ID del tuo modulo Formspree (formspree.io). Finché resta così, il modulo apre il client di posta. */
const FORMSPREE_ID = 'xxxxxxxx'
const FORMSPREE_READY = FORMSPREE_ID !== 'xxxxxxxx'

const TOPICS = ['Sito web', 'Software / ERP', 'Marketing', 'Consulenza', 'Altro'] as const

const socials = [
  { icon: IconLinkedIn, href: SITE.socials.linkedin, label: 'LinkedIn' },
  { icon: IconInstagram, href: SITE.socials.instagram, label: 'Instagram' },
  { icon: IconGitHub, href: SITE.socials.github, label: 'GitHub' },
]

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

const field =
  'w-full rounded-2xl border border-bg/15 bg-bg/[0.06] px-4 py-3.5 text-bg outline-none transition placeholder:text-bg/35 focus:border-accent-light focus:bg-bg/10'

export default function Contact() {
  const rootRef = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [topic, setTopic] = useState<string>(TOPICS[0])
  const prefill = (useLocation().state as { message?: string } | null)?.message ?? ''

  useGSAP(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-letter]', { yPercent: 115, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: 0.05, delay: 0.2 })
      gsap.fromTo('[data-c-in]', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.55 })
      gsap.fromTo('[data-card]', { opacity: 0, y: 50, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'expo.out', delay: 0.45 })
    })
    return () => mm.revert()
  }, [])

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const data = new FormData(form)
    data.set('tipo', topic)

    if (!FORMSPREE_READY) {
      const body = `Ciao Marco,\n\n${data.get('messaggio')}\n\n— ${data.get('nome')} (${data.get('email')})\nTipo di progetto: ${topic}`
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Nuovo progetto: ${topic}`)}&body=${encodeURIComponent(body)}`
      setStatus('mailto')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <motion.main
      ref={rootRef}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="relative min-h-screen overflow-hidden bg-ink text-bg"
    >
      <HelmetSEO
        title="Contatti — Marco Vittorino | Parliamo del tuo progetto"
        description="Contatta Marco Vittorino per consulenza su siti web, software, ERP e strategia di crescita. Calabria, Italia."
        canonical="https://marcovittorino.com/contatti"
      />
      <div className="absolute inset-0 opacity-60" aria-hidden>
        <ShaderBackground />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink" aria-hidden />

      <div className="relative mx-auto grid max-w-[1400px] gap-14 px-6 pb-24 pt-32 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pt-36">
        <div className="flex flex-col">
          <p data-c-in className="eyebrow text-bg/60">Contatti</p>
          <h1 className="display mt-5 text-[clamp(3.6rem,11vw,10rem)] leading-[0.86] tracking-[-0.045em]" aria-label="Parliamo.">
            {'Parliamo'.split('').map((c, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
                <span data-letter className="inline-block will-change-transform">
                  {c}
                </span>
              </span>
            ))}
            <span className="accent-serif text-accent-light" aria-hidden>.</span>
          </h1>
          <p data-c-in className="mt-8 max-w-md text-[1.1rem] leading-relaxed text-bg/70">
            Hai un progetto, un problema da risolvere o un&apos;idea ancora grezza? Raccontamela: rispondo di persona, di solito entro un giorno lavorativo.
          </p>

          <div data-c-in className="mt-10">
            <CopyEmail className="inline-flex items-center gap-3 rounded-full bg-bg/10 py-1.5 pl-5 pr-1.5 text-[0.95rem] text-bg ring-1 ring-bg/20 backdrop-blur transition-colors hover:bg-bg/15" />
          </div>

          <div data-c-in className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-bg/55">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-signal" />
              Aperto a nuovi progetti
            </span>
            <span>{SITE.city}, Italia</span>
          </div>

          <div data-c-in className="mt-8 flex gap-3">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-bg/20 text-bg/80 transition-colors hover:border-bg hover:bg-bg hover:text-ink"
                aria-label={label}
                data-cursor-hover
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <form
          data-card
          onSubmit={onSubmit}
          noValidate={false}
          className="relative self-start rounded-[2rem] border border-bg/15 bg-bg/[0.07] p-7 shadow-[0_40px_120px_-40px_rgba(35,65,245,0.55)] backdrop-blur-2xl md:p-9"
        >
          {status === 'sent' ? (
            <div role="status" className="flex min-h-[26rem] flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-bg">
                <Check className="h-8 w-8" />
              </span>
              <p className="display mt-6 text-3xl">Messaggio inviato.</p>
              <p className="mt-3 max-w-xs text-bg/65">Grazie! Ti rispondo personalmente il prima possibile.</p>
              <button type="button" onClick={() => setStatus('idle')} className="mt-8 rounded-full border border-bg/25 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-bg hover:text-ink">
                Scrivi un altro messaggio
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="mb-3 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bg/55">Di cosa hai bisogno?</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo di progetto">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={topic === t}
                      onClick={() => setTopic(t)}
                      className={`rounded-full border px-4 py-2 text-[0.85rem] font-semibold transition-all duration-300 ${
                        topic === t ? 'border-accent bg-accent text-bg' : 'border-bg/20 text-bg/70 hover:border-bg/50 hover:text-bg'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="nome" className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bg/55">Nome</label>
                <input id="nome" name="nome" type="text" required autoComplete="name" placeholder="Come ti chiami?" className={field} />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bg/55">Email</label>
                <input id="email" name="email" type="email" required autoComplete="email" placeholder="nome@azienda.it" className={field} />
              </div>
              <div>
                <label htmlFor="messaggio" className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bg/55">Il progetto</label>
                <textarea id="messaggio" name="messaggio" required rows={5} defaultValue={prefill} placeholder="Obiettivo, tempi, budget indicativo: quello che sai già." className={`${field} resize-y`} />
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                data-cursor="Invia"
                className="group flex w-full items-center justify-between rounded-full bg-bg py-2.5 pl-7 pr-2.5 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-accent hover:text-bg disabled:opacity-60"
              >
                {status === 'sending' ? 'Invio in corso…' : 'Invia il messaggio'}
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-bg transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </button>

              <p aria-live="polite" className="min-h-[1.25rem] text-[0.82rem] text-bg/55">
                {status === 'error'
                  ? `Qualcosa non ha funzionato. Scrivimi direttamente a ${SITE.email}.`
                  : status === 'mailto'
                    ? 'Si è aperto il tuo programma di posta con il messaggio già pronto: premi invia da lì.'
                    : 'Nessun call center, nessuno spam: rispondo io.'}
              </p>
            </div>
          )}
        </form>
      </div>
    </motion.main>
  )
}
