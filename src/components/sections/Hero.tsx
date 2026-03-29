import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { AnimatedText } from '@/components/ui/AnimatedText'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

export function Hero({ loaderDone }: { loaderDone: boolean }) {
  const { reducedMotion } = useSmoothScroll()

  return (
    <section className="relative flex min-h-screen flex-col justify-end overflow-hidden pb-24 pt-32 md:pb-32">
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a0505] via-bg to-bg" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(192,57,43,0.35),transparent_55%)]" />
      <div className="grain-bg absolute inset-0 opacity-90" aria-hidden />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-[50vh] w-[50vh] rounded-full bg-accent/20 blur-[120px]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 md:px-10">
        <div className="max-w-5xl">
          <AnimatedText
            as="h1"
            className="font-serif text-hero font-normal leading-[0.95] tracking-tight text-text"
            delay={loaderDone ? 0.2 : 0.8}
            disabled={!loaderDone || reducedMotion}
          >
            Trasformo idee in crescita.
          </AnimatedText>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: loaderDone ? 1 : 0,
              y: loaderDone ? 0 : 20,
            }}
            transition={{ delay: reducedMotion ? 0 : 0.9, duration: 0.6 }}
            className="mt-8 max-w-2xl text-lg text-muted md:text-xl"
          >
            Strategia, tecnologia e marketing per far crescere il tuo business.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: loaderDone ? 1 : 0, y: loaderDone ? 0 : 16 }}
            transition={{ delay: reducedMotion ? 0 : 1.1, duration: 0.5 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <MagneticButton
              to="/portfolio"
              className="rounded-full border border-accent bg-accent px-8 py-4 text-sm font-semibold uppercase tracking-wider text-text hover:bg-accent-light"
            >
              Scopri il mio lavoro
            </MagneticButton>
            <MagneticButton
              to="/contatti"
              className="rounded-full border border-border bg-transparent px-8 py-4 text-sm font-semibold uppercase tracking-wider text-text hover:border-accent"
            >
              Parliamo
            </MagneticButton>
          </motion.div>
        </div>

        <motion.div
          className="mt-20 flex justify-center md:justify-start"
          initial={{ opacity: 0 }}
          animate={{ opacity: loaderDone ? 1 : 0 }}
          transition={{ delay: 1.4 }}
          aria-hidden
        >
          <div className="flex flex-col items-center gap-2 text-muted">
            <span className="text-[0.65rem] uppercase tracking-[0.3em]">Scroll</span>
            <motion.div
              animate={reducedMotion ? {} : { y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            >
              <ChevronDown className="h-6 w-6" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
