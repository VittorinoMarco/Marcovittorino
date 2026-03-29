/** Siti realizzati per clienti vs prodotti/software propri */
export type ProjectGroup = 'siti' | 'progetti-e-prodotti'

export type PortfolioProject = {
  id: string
  title: string
  group: ProjectGroup
  description: string
  tags: string[]
  href?: string
  status?: 'live' | 'soon' | 'private'
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: 'siti-fb',
    title: 'Siti web per F&B',
    group: 'siti',
    description:
      'Piattaforma e siti vetrina per ristoranti, pizzerie e hotel: performance, SEO e identità digitale su misura.',
    tags: ['React', 'WordPress', 'Tailwind'],
    href: 'https://siti.marcovittorino.com',
    status: 'live',
  },
  {
    id: 'siti-vetrina',
    title: 'Siti vetrina e landing',
    group: 'siti',
    description:
      'Landing page e siti one-page per professionisti e brand: focus su conversione e presenza online.',
    tags: ['Web design', 'SEO', 'Performance'],
    href: 'https://siti.marcovittorino.com',
    status: 'live',
  },
  {
    id: 'erp-spirito',
    title: 'ERP Spirito Alchemico',
    group: 'progetti-e-prodotti',
    description: 'Gestionale su misura per cantine e filiere: stock, ordini e tracciabilità.',
    tags: ['React', 'Node.js', 'PocketBase'],
    href: 'https://erp.marcovittorino.com',
    status: 'live',
  },
  {
    id: 'menu-veloci',
    title: 'Menu Veloci',
    group: 'progetti-e-prodotti',
    description: 'Prodotto SaaS: menu digitali QR per locali, aggiornabili in tempo reale.',
    tags: ['React', 'TypeScript', 'Supabase'],
    href: 'https://menuveloci.it',
    status: 'live',
  },
  {
    id: 'socialhub',
    title: 'SocialHub',
    group: 'progetti-e-prodotti',
    description: 'Automazione e intelligenza artificiale per la gestione dei social.',
    tags: ['AI', 'React', 'Automation'],
    status: 'soon',
  },
  {
    id: 'jarvis',
    title: 'Jarvis OS',
    group: 'progetti-e-prodotti',
    description: 'Sistema privato per finanza, workflow e automazione.',
    tags: ['TypeScript', 'Finance', 'AI'],
    status: 'private',
  },
]

export type PortfolioFilter = 'tutti' | 'siti' | 'progetti-e-prodotti'

export function projectMatchesFilter(project: PortfolioProject, filter: PortfolioFilter): boolean {
  if (filter === 'tutti') return true
  if (filter === 'siti') return project.group === 'siti'
  if (filter === 'progetti-e-prodotti') return project.group === 'progetti-e-prodotti'
  return true
}

export function groupLabel(group: ProjectGroup): string {
  return group === 'siti' ? 'Siti realizzati' : 'Progetti e prodotti'
}
