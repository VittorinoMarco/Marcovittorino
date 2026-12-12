import { Helmet } from 'react-helmet-async'

type HelmetSEOProps = {
  title: string
  description: string
  canonical: string
  keywords?: string
}

const siteUrl = 'https://marcovittorino.com'
const ogImage = `${siteUrl}/og-image.jpg`

export function HelmetSEO({ title, description, canonical, keywords }: HelmetSEOProps) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      <link rel="canonical" href={canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content="Marco Vittorino — Consulente business e informatico" />
      <meta
        property="og:description"
        content="Strategia, siti web, software su misura e marketing: business e tecnologia nella stessa stanza. Calabria."
      />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={canonical} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="Marco Vittorino — Consulente business e informatico" />
      <meta
        name="twitter:description"
        content="Strategia, siti web, software su misura e marketing: business e tecnologia nella stessa stanza. Calabria."
      />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  )
}
