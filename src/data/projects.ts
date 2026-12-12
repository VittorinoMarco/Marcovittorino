/**
 * Progetti mostrati nel sito.
 * - `image`: anteprima reale (screenshot in /public/previews, striscia di 2 schermate).
 * - `cover`: mockup illustrativo per i progetti riservati o senza anteprima pubblica.
 * - `url`: link al sito pubblico. I progetti privati dei clienti non hanno link.
 * - `soon`: sito pronto ma con dominio ancora da collegare: anteprima senza link, etichetta "Presto online".
 */
/** Cambia questo valore quando rifai un'anteprima: il server le tiene in cache 7 giorni. */
const PREVIEW_V = '2'
const preview = (id: string) => `/previews/${id}.webp?v=${PREVIEW_V}`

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
  /** Testo nella barra del browser della copertina, per i progetti senza indirizzo pubblico. */
  label?: string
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
    image: preview('spiritoalchemico'),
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
    category: 'E-commerce · Profumeria artistica',
    blurb: 'Sito e pre-order di una profumeria artistica calabrese: profumi all’acqua di mare, affinati sei mesi a 35 metri nel Tirreno.',
    tags: ['E-commerce', 'Design', 'Pre-order'],
    url: 'https://lumenmaris.it',
    image: preview('lumenmaris'),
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
    image: preview('lidazzurro'),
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
    image: preview('adesivendo'),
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
    image: preview('veraitalia'),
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
    image: preview('cantinenorma'),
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
    image: preview('residencesoleluna'),
  },
  {
    id: 'dimoradelleacque',
    title: 'Dimora delle Acque',
    kinds: ['sito'],
    category: 'Sito · Ospitalità',
    blurb: 'Presenza online di una dimora di charme: immagini grandi, tono calmo, contatto immediato.',
    tags: ['Ospitalità', 'Sito', 'SEO'],
    url: 'https://dimoradelleacque.it',
    image: preview('dimoradelleacque'),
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
    image: preview('bencotta'),
  },
  {
    id: 'vecchiofrantoio',
    title: 'Il Vecchio Frantoio',
    kinds: ['sito', 'branding'],
    category: 'Branding · Sito · Ristorazione',
    blurb: 'Ristorante e brace a Diamante: identità, sito e comunicazione.',
    tags: ['Branding', 'Sito', 'Ristorazione'],
    url: 'https://www.vecchiofrantoio.com',
    image: preview('vecchiofrantoio'),
  },
  {
    id: 'puroburger',
    title: 'Puro Burger',
    kinds: ['sito'],
    category: 'Sito · Ristorazione',
    blurb: 'Sito per un burger concept che racconta la filiera: carne di scottona, zero additivi, menu e ordini online in un tono diretto.',
    tags: ['Ristorazione', 'Sito', 'Ordini'],
    url: 'https://www.puroburgeritalia.it',
    image: preview('puroburger'),
  },
  {
    id: 'studiolegalevls',
    title: 'Studio Legale VLS',
    kinds: ['sito'],
    category: 'Sito · Professionisti',
    blurb: 'Sito istituzionale per lo studio legale associato: autorevolezza, aree di attività e contatto diretto.',
    tags: ['Professionisti', 'Sito', 'SEO'],
    url: 'https://www.studiolegalevls.it',
    image: preview('studiolegalevls'),
  },
  {
    id: 'fratellimele',
    title: 'Fratelli Mele',
    kinds: ['sito'],
    category: 'Nuovo sito',
    blurb: 'Il nuovo sito dello showroom di famiglia, attivo dal 1960: pavimenti, bagni, clima, colori e giardino con un tono più vicino e il contatto sempre a portata.',
    tags: ['Redesign', 'Sito', 'SEO'],
    image: preview('fratellimele'),
    soon: true,
  },
  {
    id: 'schisano',
    title: 'Sanitaria Schisano',
    kinds: ['sito'],
    category: 'Nuovo sito',
    blurb: 'Il nuovo sito della sanitaria: dai prodotti per l’infanzia all’ortopedia, reparti chiari e un percorso semplice per chi cerca e chiede.',
    tags: ['Redesign', 'Sito', 'Reparti'],
    image: preview('schisano'),
    soon: true,
  },
  {
    id: 'fiovit',
    title: 'Fiovit',
    kinds: ['branding'],
    category: 'Branding · Piattaforma digitale',
    blurb: 'Identità visiva, sito e comunicazione di una piattaforma digitale per psicologi e terapeuti.',
    tags: ['Branding', 'Sito', 'Software'],
    label: 'piattaforma per psicologi',
    image: preview('fiovit'),
  },
  {
    id: 'figlibottarga',
    title: 'Figli di Bottarga',
    kinds: ['sito', 'branding'],
    category: 'Sito · Branding · Ristorazione',
    blurb: 'Wine bar con cucina a San Nicola Arcella: sito, menù e comunicazione per un locale di pesce locale e vini artigianali.',
    tags: ['Sito', 'Branding', 'Ristorazione'],
    url: 'https://www.figlidibottarga.com',
    image: preview('figlibottarga'),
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
