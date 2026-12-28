import type { ReactNode } from 'react'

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
  return (
    <main className="mx-auto min-h-svh max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
      <a href="/" className="font-display text-lg font-bold text-action">
        CampusRD
      </a>
      <article className="mt-12 sm:mt-16">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-action">
          Lista de espera
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-3 text-sm text-muted">Actualizado: {updated}</p>
        <div className="legal-copy mt-8 space-y-7 text-sm leading-7 text-muted">
          {children}
        </div>
      </article>
      <a
        href="/"
        className="mt-12 inline-flex h-11 items-center rounded-lg bg-action px-5 text-sm font-semibold text-white"
      >
        Volver a CampusRD
      </a>
    </main>
  )
}
