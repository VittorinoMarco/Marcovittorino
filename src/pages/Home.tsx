import { motion } from 'framer-motion'
import { About } from '@/components/sections/About'
import { Bridge } from '@/components/sections/Bridge'
import { ContactCTA } from '@/components/sections/ContactCTA'
import { Hero } from '@/components/sections/Hero'
import { Manifesto } from '@/components/sections/Manifesto'
import { Marquee } from '@/components/sections/Marquee'
import { Mcp } from '@/components/sections/Mcp'
import { Method } from '@/components/sections/Method'
import { Services } from '@/components/sections/Services'
import { Simulator } from '@/components/sections/Simulator'
import { Work } from '@/components/sections/Work'
import { HelmetSEO } from '@/components/seo/HelmetSEO'
import { pageVariants } from '@/utils/animations'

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
        title="Marco Vittorino — Consulente business e informatico | Calabria"
        description="Marco Vittorino, consulente business e informatico in Calabria: strategia, siti web, software su misura, ERP, SaaS e marketing per far crescere la tua azienda."
        keywords="Marco Vittorino, consulente business, consulente informatico Calabria, sviluppo siti web, ERP gestionale, SaaS, marketing digitale, consulenza strategica"
        canonical="https://marcovittorino.com"
      />
      <Hero loaderDone={loaderDone} />
      <Marquee />
      <Manifesto />
      <Bridge />
      <Services />
      <Simulator />
      <Mcp />
      <Method />
      <Work />
      <About />
      <ContactCTA />
    </motion.main>
  )
}
