/**
 * Progetti mostrati nel sito.
 * - `image`: anteprima reale (screenshot in /public/previews, striscia di 2 schermate).
 * - `cover`: mockup illustrativo per i progetti riservati o senza anteprima pubblica.
 * - `url`: link al sito pubblico. I progetti privati dei clienti non hanno link.
 * - `soon`: sito pronto ma con dominio ancora da collegare: anteprima senza link, etichetta "Presto online".
 */
export type ProjectKind = 'sito' | 'branding' | 'software'

export type CoverKey = 'erp' | 'lifeos' | 'workhub' | 'salu' | 'menu' | 'typo'

export type Project = {
  id: string
  title: string
  kinds: ProjectKind[]
  category: string
  blurb: string
  tags: string[]
  url?: string
  image?: string
  cover?: CoverKey
  /** Per la copertina tipografica. */
  tone?: { bg: string; fg: string; accent: string }
  private?: boolean
  soon?: boolean
  featured?: boolean
}

export const projects: Project[] = [
  {
    id: 'spiritoalchemico',
    title: 'Spirito Alchemico',
    kinds: ['sito', 'branding'],
    category: 'Sito · Identità · Liquori',
    blurb: 'Liquori all’acqua di mare: identità, sito e vendita online per una linea artigianale, con verifica dell’età e gestionale dedicato.',
    tags: ['Branding', 'Sito', 'E-commerce'],
    url: 'https://spiritoalchemico.com',
    image: '/previews/spiritoalchemico.webp',
    featured: true,
  },
  {
    id: 'erp-spirito',
    title: 'ERP Spirito Alchemico',
    kinds: ['software'],
    category: 'Software su misura · ERP',
    blurb: 'Gestionale per magazzino, ordini, spedizioni e provvigioni agenti: ogni vendita tracciata dalla bozza alla consegna. Controllabile anche da ChatGPT e Claude tramite MCP.',
    tags: ['ERP', 'Magazzino', 'Ordini', 'MCP'],
    cover: 'erp',
    private: true,
    featured: true,
  },
  {
    id: 'workhub',
    title: 'WorkHub',
    kinds: ['software'],
    category: 'Prodotto proprio · Piattaforma di lavoro',
    blurb: 'Il sistema con cui gestisco tutto il lavoro: social, ticket risolti in autonomia dall’AI, task visibili al cliente e una knowledge del progetto con cui parlare.',
    tags: ['AI', 'Ticket', 'Social', 'Knowledge'],
    cover: 'workhub',
    private: true,
    featured: true,
  },
  {
    id: 'lumenmaris',
    title: 'Lumen Maris',
    kinds: ['sito'],
    category: 'E-commerce · Handmade',
    blurb: 'Negozio online di rosari artigianali: atmosfera, fiducia e un percorso d’acquisto pensato per il regalo.',
    tags: ['E-commerce', 'Design', 'Conversione'],
    url: 'https://lumenmaris.it',
    image: '/previews/lumenmaris.webp',
    featured: true,
  },
  {
    id: 'lidazzurro',
    title: 'Lid’Azzurro',
    kinds: ['sito', 'branding'],
    category: 'Branding · Sito · Ristorazione',
    blurb: 'Identità, sito e prenotazione dei tavoli per pizzeria e ristorante sul mare: dal logo alla presenza digitale.',
    tags: ['Branding', 'Sito', 'Marketing'],
    url: 'https://lidazzurro.it',
    image: '/previews/lidazzurro.webp',
    featured: true,
  },
  {
    id: 'lifeos',
    title: 'Life OS',
    kinds: ['software'],
    category: 'Prodotto proprio · Sistema personale',
    blurb: 'Il sistema operativo con cui organizzo giornate, abitudini e progetti: dashboard, routine e insight. Si usa anche da ChatGPT e Claude tramite MCP.',
    tags: ['Dashboard', 'Routine', 'AI', 'MCP'],
    cover: 'lifeos',
    private: true,
    featured: true,
  },
  {
    id: 'salu',
    title: 'Salù',
    kinds: ['software'],
    category: 'Prodotto proprio · App mobile',
    blurb: 'App iOS che legge Apple Salute e Apple Watch e si collega a Life OS e a ChatGPT o Claude per analizzare sonno, allenamenti e routine.',
    tags: ['iOS', 'Apple Salute', 'AI', 'MCP'],
    cover: 'salu',
    private: true,
    featured: true,
  },
  {
    id: 'adesivendo',
    title: 'Adesivendo',
    kinds: ['sito', 'software'],
    category: 'Sito · Software online',
    blurb: 'Un sito che è anche un software: scegli forma, misura e materiale, carichi il disegno e vedi l’anteprima in scala reale e il prezzo prima di ordinare adesivi su misura.',
    tags: ['Configuratore', 'E-commerce', 'Software'],
    image: '/previews/adesivendo.webp',
    soon: true,
  },
  {
    id: 'veraitalia',
    title: 'Vera Italia',
    kinds: ['software', 'sito'],
    category: 'Motore di prenotazione',
    blurb: 'Motore di prenotazione per esperienze e ospitalità: disponibilità in tempo reale e richieste dirette, senza intermediari.',
    tags: ['Prenotazioni', 'Web app', 'Integrazioni'],
    url: 'https://veraitalia.it',
    image: '/previews/veraitalia.webp',
    featured: true,
  },
  {
    id: 'cantinenorma',
    title: 'Cantine Norma',
    kinds: ['software', 'sito'],
    category: 'SaaS proprio · Vino',
    blurb: 'SaaS per l’e-label del vino: etichetta digitale con QR, generata e assegnata al lotto solo quando serve.',
    tags: ['SaaS', 'E-label', 'QR'],
    url: 'https://cantinenorma.it',
    image: '/previews/cantinenorma.webp',
  },
  {
    id: 'menu-veloci',
    title: 'Menu Veloci',
    kinds: ['software'],
    category: 'SaaS proprio · Menu digitali',
    blurb: 'Menu digitali con QR code per i locali, aggiornabili in tempo reale e sempre in ordine.',
    tags: ['SaaS', 'QR', 'Ristorazione'],
    url: 'https://menuveloci.it',
    cover: 'menu',
  },
  {
    id: 'residencesoleluna',
    title: 'Residence Soleluna',
    kinds: ['sito'],
    category: 'Sito · Ospitalità',
    blurb: 'Sito per un residence: appartamenti, servizi e richieste di prenotazione diretta.',
    tags: ['Ospitalità', 'Sito', 'SEO'],
    url: 'https://residencesoleluna.it',
    image: '/previews/residencesoleluna.webp',
  },
  {
    id: 'dimoradelleacque',
    title: 'Dimora delle Acque',
    kinds: ['sito'],
    category: 'Sito · Ospitalità',
    blurb: 'Presenza online di una dimora di charme: immagini grandi, tono calmo, contatto immediato.',
    tags: ['Ospitalità', 'Sito', 'SEO'],
    url: 'https://dimoradelleacque.it',
    image: '/previews/dimoradelleacque.webp',
  },
  {
    id: 'hotelsangiorgio',
    title: 'Hotel San Giorgio',
    kinds: ['sito', 'branding'],
    category: 'Branding · Sito · Ospitalità',
    blurb: 'Identità e sito per un hotel sulla costa: comunicazione digitale e prenotazioni dirette.',
    tags: ['Branding', 'Sito', 'Marketing'],
    url: 'https://hotelsangiorgiosna.it',
    cover: 'typo',
    tone: { bg: '#10304B', fg: '#F4EBDD', accent: '#E7B04B' },
  },
  {
    id: 'bencotta',
    title: 'Bencotta',
    kinds: ['sito'],
    category: 'Sito · Ristorazione',
    blurb: 'Sito per un brand di pizza: menu, ordini online, delivery e franchising in un’unica presenza.',
    tags: ['Ristorazione', 'Delivery', 'Sito'],
    url: 'https://bencotta.it',
    image: '/previews/bencotta.webp',
  },
  {
    id: 'vecchiofrantoio',
    title: 'Il Vecchio Frantoio',
    kinds: ['sito', 'branding'],
    category: 'Branding · Sito · Ristorazione',
    blurb: 'Ristorante e brace a Diamante: identità, sito e comunicazione.',
    tags: ['Branding', 'Sito', 'Ristorazione'],
    url: 'https://www.vecchiofrantoio.com',
    image: '/previews/vecchiofrantoio.webp',
  },
  {
    id: 'puroburger',
    title: 'Puro Burger',
    kinds: ['sito'],
    category: 'Sito · Ristorazione',
    blurb: 'Sito per un burger concept che racconta la filiera: carne di scottona, zero additivi, menu e ordini online in un tono diretto.',
    tags: ['Ristorazione', 'Sito', 'Ordini'],
    url: 'https://www.puroburgeritalia.it',
    image: '/previews/puroburger.webp',
  },
  {
    id: 'studiolegalevls',
    title: 'Studio Legale VLS',
    kinds: ['sito'],
    category: 'Sito · Professionisti',
    blurb: 'Sito istituzionale per lo studio legale associato: autorevolezza, aree di attività e contatto diretto.',
    tags: ['Professionisti', 'Sito', 'SEO'],
    url: 'https://www.studiolegalevls.it',
    image: '/previews/studiolegalevls.webp',
  },
  {
    id: 'fratellimele',
    title: 'Fratelli Mele',
    kinds: ['sito'],
    category: 'Nuovo sito',
    blurb: 'Il nuovo sito dello showroom di famiglia, attivo dal 1960: pavimenti, bagni, clima, colori e giardino con un tono più vicino e il contatto sempre a portata.',
    tags: ['Redesign', 'Sito', 'SEO'],
    image: '/previews/fratellimele.webp',
    soon: true,
  },
  {
    id: 'schisano',
    title: 'Sanitaria Schisano',
    kinds: ['sito'],
    category: 'Nuovo sito',
    blurb: 'Il nuovo sito della sanitaria: dai prodotti per l’infanzia all’ortopedia, reparti chiari e un percorso semplice per chi cerca e chiede.',
    tags: ['Redesign', 'Sito', 'Reparti'],
    image: '/previews/schisano.webp',
    soon: true,
  },
  {
    id: 'fiovit',
    title: 'Fiovit',
    kinds: ['branding'],
    category: 'Branding · Marketing digitale',
    blurb: 'Identità visiva e comunicazione digitale di un nuovo marchio.',
    tags: ['Branding', 'Marketing'],
    url: 'https://frizzico.studio/Fiovit.html',
    image: '/previews/fiovit.webp',
  },
  {
    id: 'figlibottarga',
    title: 'Figli di Bottarga',
    kinds: ['branding'],
    category: 'Branding · Marketing digitale',
    blurb: 'Brand e comunicazione per un prodotto di eccellenza del territorio.',
    tags: ['Branding', 'Marketing'],
    url: 'https://frizzico.studio/Figli-di-bottarga.html',
    image: '/previews/figlibottarga.webp',
  },
]

export type ProjectFilter = 'tutti' | ProjectKind

export const FILTERS: { id: ProjectFilter; label: string }[] = [
  { id: 'tutti', label: 'Tutti' },
  { id: 'sito', label: 'Siti web' },
  { id: 'branding', label: 'Branding' },
  { id: 'software', label: 'Software & SaaS' },
]

export function matchesFilter(p: Project, f: ProjectFilter): boolean {
  return f === 'tutti' || p.kinds.includes(f)
}
