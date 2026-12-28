import type { ReactNode } from 'react'
import { Share2 } from 'lucide-react'

interface LegalPageProps {
  title: string
  updated: string
  children: ReactNode
}

export default function LegalPage({
  title,
  updated,
  children,
}: LegalPageProps) {
  const pageUrl = encodeURIComponent(window.location.href)
  const shareText = `Lee ${title} de CampusRD`
  const socialLinks = [
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}: ${window.location.href}`)}`,
    },
    {
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`,
    },
    {
      label: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${pageUrl}`,
    },
  ]

  return (
    <main className="mx-auto min-h-svh max-w-4xl px-4 py-6 sm:px-6 sm:py-12">
      <a
        href="/"
        className="inline-flex min-h-11 items-center font-display text-lg font-bold text-action focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
      >
        CampusRD
      </a>
      <article className="mt-5 rounded-2xl border border-line bg-surface px-5 py-7 shadow-sm sm:mt-8 sm:px-10 sm:py-10">
        <header className="border-b border-line pb-6 sm:pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-action">
            Lista de espera
          </p>
          <h1 className="mt-3 break-words font-display text-[clamp(2rem,7vw,3rem)] font-bold leading-[1.08] tracking-tight text-ink">
            {title}
          </h1>
          <p className="mt-3 text-sm text-muted">Actualizado: {updated}</p>
        </header>
        <div className="legal-copy mt-7 space-y-7 text-[0.9375rem] leading-7 text-muted sm:mt-9 sm:text-base">
          {children}
        </div>
        <section
          aria-label="Compartir esta página"
          className="mt-9 border-t border-line pt-6 sm:mt-11 sm:pt-8"
        >
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Share2 aria-hidden="true" className="size-4 text-action" />
            Compartir esta página
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {socialLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink transition hover:border-action hover:text-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action sm:flex-none"
              >
                {label}
              </a>
            ))}
          </div>
        </section>
      </article>
      <a
        href="/"
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action sm:mt-8 sm:w-auto"
      >
        Volver a CampusRD
      </a>
    </main>
  )
}
