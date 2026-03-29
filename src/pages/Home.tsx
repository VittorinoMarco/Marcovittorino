import { motion } from 'framer-motion'
import { About } from '@/components/sections/About'
import { ContactCTA } from '@/components/sections/ContactCTA'
import { ExternalProjects } from '@/components/sections/ExternalProjects'
import { Hero } from '@/components/sections/Hero'
import { PortfolioPreview } from '@/components/sections/Portfolio'
import { Quote } from '@/components/sections/Quote'
import { Services } from '@/components/sections/Services'
import { pageVariants } from '@/utils/animations'
import { HelmetSEO } from '@/components/seo/HelmetSEO'

export default function Home({ loaderDone }: { loaderDone: boolean }) {
  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen"
    >
      <HelmetSEO
        title="Marco Vittorino — Growth Business Consultant | Tecnologia, Marketing, Strategia"
        description="Marco Vittorino è un consulente di crescita business specializzato in siti web, piattaforme software, ERP e strategie di marketing. Roma, Italia."
        keywords="Marco Vittorino, Vittorino consulente, growth business consultant Roma, sviluppo siti web Roma, consulente marketing digitale, ERP gestionale, SaaS sviluppo"
        canonical="https://marcovittorino.com"
      />
      <Hero loaderDone={loaderDone} />
      <About />
      <Services />
      <PortfolioPreview />
      <ExternalProjects />
      <Quote />
      <ContactCTA />
    </motion.main>
  )
}
