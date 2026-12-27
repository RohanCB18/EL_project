type RankedProject = {
  project: { project_id: number; title: string }
  score: number
  termContributions: { term: string; contribution: number }[]
}

export function ScoreBar({ label, value, kind }: {
  label: string
  value: number
  kind: "similarity" | "share"
}) {
  const fraction = Math.min(1, Math.max(0, value))
  const smallPositive = fraction > 0 && fraction < 0.005
  const similarityLabel = smallPositive ? "<0.01" : fraction.toFixed(2)
  const shareLabel = smallPositive ? "<1%" : `${Math.round(fraction * 100)}%`
  const displayed = kind === "similarity" ? similarityLabel : shareLabel

  return (
    <span className="block w-full space-y-1">
      <span className="flex items-baseline justify-between gap-3 text-xs">
        <span className="min-w-0 break-words text-stone-700">{label}</span>
        <span className="shrink-0 font-medium tabular-nums text-stone-900">{displayed}</span>
      </span>
      <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-stone-200">
        <span
          className={kind === "similarity" ? "block h-full rounded-full bg-[#594269]" : "block h-full rounded-full bg-[#47705a]"}
          style={{ width: `${fraction * 100}%` }}
        />
      </span>
    </span>
  )
}

export function RelevanceCharts({ matches }: { matches: RankedProject[] }) {
  const topMatch = matches[0]
  if (!topMatch) return null

  const shownContribution = topMatch.termContributions.reduce((sum, { contribution }) => sum + contribution, 0)
  const otherContribution = Math.max(0, topMatch.score - shownContribution)

  return (
    <section aria-labelledby="topic-search-analysis" className="space-y-4 rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-6">
      <h2 id="topic-search-analysis" className="font-serif text-lg font-medium text-stone-900">Search analysis</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <figure className="min-w-0 space-y-3">
          <figcaption>
            <h3 className="text-sm font-semibold text-stone-900">Top results by cosine similarity</h3>
            <p className="mt-1 text-xs text-stone-600">0–1 match score</p>
          </figcaption>
          <ol className="space-y-2.5">
            {matches.slice(0, 5).map(({ project, score }) => (
              <li key={project.project_id}><ScoreBar label={project.title} value={score} kind="similarity" /></li>
            ))}
          </ol>
        </figure>
        <figure className="min-w-0 space-y-3">
          <figcaption>
            <h3 className="text-sm font-semibold text-stone-900">What drives the top match</h3>
            <p className="mt-1 text-xs text-stone-600">Term contributions for <strong>{topMatch.project.title}</strong></p>
          </figcaption>
          <ul className="space-y-2.5">
            {topMatch.termContributions.map(({ term, contribution }) => (
              <li key={term}><ScoreBar label={term} value={contribution / topMatch.score} kind="share" /></li>
            ))}
            {otherContribution / topMatch.score > 0.000001 && (
              <li><ScoreBar label="Other matching terms" value={otherContribution / topMatch.score} kind="share" /></li>
            )}
          </ul>
        </figure>
      </div>
      <p className="text-xs text-stone-600">TF-IDF gives more weight to terms that occur in fewer projects.</p>
    </section>
  )
}
