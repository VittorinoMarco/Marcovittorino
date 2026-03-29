import { ExternalLink } from 'lucide-react'

const links = [
  { label: 'Siti Web', href: 'https://siti.marcovittorino.com', desc: 'Presenza digitale per il food.' },
  { label: 'ERP Cantine', href: 'https://erp.marcovittorino.com', desc: 'Gestionale per cantine e filiere.' },
  { label: 'Menu Veloci', href: 'https://menuveloci.it', desc: 'Menu digitali per locali.' },
]

export function ExternalProjects() {
  return (
    <section className="border-t border-border py-20 md:py-24">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <p className="text-[0.75rem] uppercase tracking-[0.2em] text-muted">Progetti esterni</p>
        <h2 className="mt-3 font-serif text-3xl text-text md:text-4xl">Ecosistema digitale</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col rounded-xl border border-border bg-bg/80 p-6 transition hover:border-accent"
              data-cursor-hover
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif text-xl text-text">{item.label}</span>
                <ExternalLink className="h-5 w-5 text-muted transition group-hover:text-accent" />
              </div>
              <p className="mt-3 text-sm text-muted">{item.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
