export type ProjectCategory = 'Siti Web' | 'Software & ERP' | 'SaaS' | 'Software'

export type PortfolioProject = {
  id: string
  title: string
  category: ProjectCategory
  description: string
  tags: string[]
  href?: string
  status?: 'live' | 'soon' | 'private'
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: '1',
    title: 'Siti Web F&B',
    category: 'Siti Web',
    description: 'Siti web ad alte performance per food & beverage.',
    tags: ['React', 'WordPress', 'Tailwind'],
    href: 'https://siti.marcovittorino.com',
    status: 'live',
  },
  {
    id: '2',
    title: 'ERP Spirito Alchemico',
    category: 'Software & ERP',
    description: 'Gestionale su misura per cantine e filiere.',
    tags: ['React', 'Node.js', 'PocketBase'],
    href: 'https://erp.marcovittorino.com',
    status: 'live',
  },
  {
    id: '3',
    title: 'Menu Veloci',
    category: 'SaaS',
    description: 'Piattaforma menu digitali per locali.',
    tags: ['React', 'TypeScript', 'Supabase'],
    href: 'https://menuveloci.it',
    status: 'live',
  },
  {
    id: '4',
    title: 'SocialHub',
    category: 'SaaS',
    description: 'Automazione e intelligenza artificiale per il social.',
    tags: ['AI', 'React', 'Automation'],
    status: 'soon',
  },
  {
    id: '5',
    title: 'Jarvis OS',
    category: 'Software',
    description: 'Sistema privato per finanza e automazione.',
    tags: ['TypeScript', 'Finance', 'AI'],
    status: 'private',
  },
]

export function projectMatchesFilter(
  project: PortfolioProject,
  filter: 'tutti' | 'siti' | 'erp' | 'saas'
): boolean {
  if (filter === 'tutti') return true
  if (filter === 'siti') return project.category === 'Siti Web'
  if (filter === 'erp')
    return project.category === 'Software & ERP' || project.category === 'Software'
  if (filter === 'saas') return project.category === 'SaaS'
  return true
}
