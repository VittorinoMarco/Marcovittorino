export const SITE = {
  name: 'Marco Vittorino',
  role: 'Consulente business & informatico',
  email: 'hello@marcovittorino.com',
  city: 'Calabria',
  url: 'https://marcovittorino.com',
  /** Partita IVA: lasciala vuota finché non la inserisci, così non compare nel footer. */
  piva: '',
  socials: {
    linkedin: 'https://www.linkedin.com/in/marcovittorino',
    instagram: 'https://instagram.com/marcovittorino',
    github: 'https://github.com/marcovittorino',
  },
} as const

/** Numeri mostrati nel sito. Verificali e aggiornali quando serve. */
export const STATS = {
  sites: 150,
  years: 5,
  clients: 30,
} as const
