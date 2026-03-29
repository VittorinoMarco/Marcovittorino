import { MagneticButton } from '@/components/ui/MagneticButton'

export function ContactCTA() {
  return (
    <section className="relative overflow-hidden bg-accent py-24 md:py-32">
      <div className="grain-bg absolute inset-0 opacity-40" aria-hidden />
      <div className="relative z-10 mx-auto max-w-[1400px] px-6 text-center md:px-10">
        <h2 className="font-serif text-section text-text">Hai un progetto in mente?</h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-text/90">
          Raccontami la tua idea. Costruiamo qualcosa di straordinario insieme.
        </p>
        <div className="mt-10 flex justify-center">
          <MagneticButton
            to="/contatti"
            className="rounded-full border border-text/30 bg-text px-10 py-4 text-sm font-semibold uppercase tracking-wider text-accent hover:bg-bg hover:text-text"
          >
            Iniziamo a parlare →
          </MagneticButton>
        </div>
      </div>
    </section>
  )
}
