import { motion } from 'framer-motion'
import gsap from 'gsap'
import { IconGitHub, IconInstagram, IconLinkedIn } from '@/components/icons/SocialIcons'
import { useRef, useState } from 'react'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { useGSAP } from '@/hooks/useGSAP'
import { pageVariants } from '@/utils/animations'

const FORMSPREE_ACTION = 'https://formspree.io/f/xxxxxxxx'

const socials = [
  { icon: IconLinkedIn, href: 'https://www.linkedin.com/in/marcovittorino', label: 'LinkedIn' },
  { icon: IconInstagram, href: 'https://instagram.com/marcovittorino', label: 'Instagram' },
  { icon: IconGitHub, href: 'https://github.com/marcovittorino', label: 'GitHub' },
]

export default function Contact() {
  const formRef = useRef<HTMLFormElement>(null)
  const [submitting, setSubmitting] = useState(false)

  useGSAP(() => {
    const form = formRef.current
    if (!form) return
    const fields = form.querySelectorAll('.field')
    gsap.fromTo(
      fields,
      { x: 48, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.15,
      }
    )
  }, [])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const form = e.currentTarget
    if (!form.reportValidity()) return
    e.preventDefault()
    setSubmitting(true)
    fetch(FORMSPREE_ACTION, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    })
      .then(() => {
        form.reset()
      })
      .finally(() => setSubmitting(false))
  }

  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pb-24 pt-32"
    >
      <HelmetSEO
        title="Contatti — Marco Vittorino | Parliamo del tuo progetto"
        description="Contatta Marco Vittorino per consulenza su siti web, software, ERP e strategia di crescita. Roma, Italia."
        canonical="https://marcovittorino.com/contatti"
      />
      <div className="mx-auto grid max-w-[1400px] gap-16 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        <div>
          <h1 className="font-serif text-[clamp(2.5rem,8vw,5rem)] leading-none text-text">Parliamo.</h1>
          <p className="mt-8 max-w-md text-lg text-muted">
            Hai un&apos;idea, un progetto, una sfida? Sono qui.
          </p>
          <a
            href="mailto:hello@marcovittorino.com"
            className="mt-10 block font-serif text-2xl text-accent hover:text-accent-light md:text-3xl"
            data-cursor-hover
          >
            hello@marcovittorino.com
          </a>
          <p className="mt-6 text-muted">Roma, Italia</p>
          <div className="mt-8 flex gap-4">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border p-3 text-muted transition hover:border-accent hover:text-text"
                aria-label={label}
                data-cursor-hover
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <form
          ref={formRef}
          action={FORMSPREE_ACTION}
          method="POST"
          onSubmit={onSubmit}
          className="space-y-6 rounded-2xl border border-border bg-surface/60 p-8 backdrop-blur"
        >
          <div className="field">
            <label htmlFor="nome" className="mb-2 block text-sm uppercase tracking-wider text-muted">
              Nome
            </label>
            <input
              id="nome"
              name="nome"
              type="text"
              required
              className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-text outline-none transition focus:border-accent"
            />
          </div>
          <div className="field">
            <label htmlFor="email" className="mb-2 block text-sm uppercase tracking-wider text-muted">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-text outline-none transition focus:border-accent"
            />
          </div>
          <div className="field">
            <label htmlFor="tipo" className="mb-2 block text-sm uppercase tracking-wider text-muted">
              Tipo di progetto
            </label>
            <select
              id="tipo"
              name="tipo"
              required
              className="w-full rounded-lg border border-border bg-bg px-4 py-3 text-text outline-none transition focus:border-accent"
              defaultValue=""
            >
              <option value="" disabled>
                Seleziona…
              </option>
              <option value="sito-web">Sito Web</option>
              <option value="software-erp">Software/ERP</option>
              <option value="consulenza">Consulenza</option>
              <option value="altro">Altro</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="messaggio" className="mb-2 block text-sm uppercase tracking-wider text-muted">
              Messaggio
            </label>
            <textarea
              id="messaggio"
              name="messaggio"
              required
              rows={5}
              className="w-full resize-y rounded-lg border border-border bg-bg px-4 py-3 text-text outline-none transition focus:border-accent"
            />
          </div>
          <div className="field">
            <button
              type="submit"
              disabled={submitting}
              className="relative w-full overflow-hidden rounded-full border border-accent bg-accent py-4 text-sm font-semibold uppercase tracking-wider text-text transition hover:bg-accent-light disabled:opacity-60"
              data-cursor-hover
            >
              <span className={submitting ? 'opacity-0' : ''}>Invia</span>
              {submitting ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-text border-t-transparent" />
                </span>
              ) : null}
            </button>
          </div>
        </form>
      </div>
    </motion.main>
  )
}
