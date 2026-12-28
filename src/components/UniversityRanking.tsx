import type { UniversityStat } from '@/types/waitlist'

interface UniversityRankingProps {
  universities: UniversityStat[]
  loading?: boolean
  error?: string | null
}

export default function UniversityRanking({
  universities,
  loading = false,
  error,
}: UniversityRankingProps) {
  const topUniversities = universities.slice(0, 5)
  const largestCount = Math.max(0, ...topUniversities.map(({ count }) => count))

  return (
    <div>
      {loading ? (
        <p className="py-8 text-sm text-muted" role="status">
          Cargando datos de universidades…
        </p>
      ) : error ? (
        <p className="py-8 text-sm text-muted" role="status">
          {error}
        </p>
      ) : topUniversities.length === 0 ? (
        <p className="py-8 text-sm text-muted">
          El ranking aparecerá cuando haya estudiantes verificados.
        </p>
      ) : (
        <ol className="divide-y divide-line border-y border-line">
          {topUniversities.map((university, index) => {
            const count = Number.isFinite(university.count)
              ? Math.max(0, university.count)
              : 0
            const width =
              largestCount > 0 ? Math.max(3, (count / largestCount) * 100) : 0

            return (
              <li key={university.shortName} className="py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span className="font-display text-sm font-bold text-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate font-semibold text-ink">{university.shortName}</span>
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-muted">
                    {count.toLocaleString('es-DO')} verificados
                  </span>
                </div>
                <div
                  className="mt-3 h-1.5 overflow-hidden rounded-full bg-soft"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-action transition-[width]"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
