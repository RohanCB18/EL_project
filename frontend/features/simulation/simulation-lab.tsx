"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, FlaskConical, Pause, Play, RotateCcw } from "lucide-react"
import { API_BASE_URL } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ClusterPlot, CosineDiagram, InertiaChart, clusterColors, value } from "./simulation-charts"
import type { Simulation } from "./simulation-types"

const stages = ["Profiles", "Rules", "Cosine", "Final score", "Before admission", "K-means", "PCA result"]
const rules: Record<string, string> = {
  baseline: "Baseline", domains: "Shared interests", languages: "Shared languages",
  complementary: "Complementary skills", work_style: "Work style", commitment: "Commitment",
  year: "Academic year", el_marks: "EL marks", branch: "Branch",
}

export function SimulationLab() {
  const [scenario, setScenario] = useState("hybrid")
  const [embedding, setEmbedding] = useState("local")
  const [request, setRequest] = useState(0)
  const [simulation, setSimulation] = useState<Simulation | null>(null)
  const [error, setError] = useState("")
  const [position, setPosition] = useState(0)
  const [playing, setPlaying] = useState(false)
  const roundCount = simulation?.map.frames.length ?? 0
  const lastPosition = 5 + roundCount
  const stage = position < 5 ? position : position < lastPosition ? 5 : 6

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const query = new URLSearchParams({ scenario, embedding })
        const response = await fetch(`${API_BASE_URL}/api/admin/simulation?${query}`, { signal: controller.signal })
        if (!response.ok) throw Error("Could not load the simulation.")
        const data = await response.json()
        if (!controller.signal.aborted) setSimulation(data)
      } catch {
        if (!controller.signal.aborted) setError("Could not load the simulation. Check that the backend is running.")
      }
    }
    void load()
    return () => controller.abort()
  }, [scenario, embedding, request])

  useEffect(() => {
    if (!playing || position >= lastPosition) return
    const timer = window.setTimeout(() => {
      const next = position + 1
      setPosition(next)
      if (next === lastPosition) setPlaying(false)
    }, stage === 5 ? 760 : 1900)
    return () => window.clearTimeout(timer)
  }, [playing, position, lastPosition, stage])

  function resetRun() {
    setError("")
    setSimulation(null)
    setPosition(0)
    setPlaying(false)
  }

  function moveTo(next: number) {
    setPlaying(false)
    setPosition(next)
  }

  const activeRound = stage === 5 ? position - 4 : stage === 6 ? roundCount : 0
  const clusterFrame = simulation?.map.frames[activeRound - 1]
  const headings = [
    "Two students, one match", "Build the rule score", "Measure profile similarity",
    "Blend the scores", "The cohort before Nitin joins", "Assign students and move centroids", "Read the updated map",
  ]

  return (
    <section className="space-y-4" aria-labelledby="simulation-heading">
      <header className="relative overflow-hidden rounded-3xl border border-[#513866] bg-[#241631] px-5 py-6 text-white sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(ellipse_at_75%_0%,#623d79,transparent_60%),linear-gradient(#73539244_1px,transparent_1px),linear-gradient(90deg,#73539244_1px,transparent_1px)] [background-size:auto,24px_24px,24px_24px]" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="space-y-2">
            <FlaskConical className="size-5 text-[#cfaaff]" aria-hidden="true" />
            <h2 id="simulation-heading" className="study-heading">Simulation Lab</h2>
            <p className="text-sm text-[#e0d2ef]">Follow Megha and Nitin from profiles to scores to clusters.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="grid gap-1 text-xs text-[#ecdcff]">
              Nitin’s profile
              <select value={scenario} onChange={event => { resetRun(); setScenario(event.target.value) }}
                className="rounded-xl border border-[#86679d] bg-[#302043] px-3 py-2 text-white">
                <option value="hybrid">AI + web</option>
                <option value="vision">Computer vision</option>
                <option value="iot">IoT + robotics</option>
              </select>
            </label>
            <label className="grid gap-1 text-xs text-[#ecdcff]">
              Profile comparison
              <select value={embedding} onChange={event => { resetRun(); setEmbedding(event.target.value) }}
                className="rounded-xl border border-[#86679d] bg-[#302043] px-3 py-2 text-white">
                <option value="local">Local demo vectors</option>
                <option value="gemini">Gemini embeddings</option>
              </select>
            </label>
          </div>
        </div>
        <p className="relative mt-3 text-xs text-[#d8c5eb]">Fictional profiles. Runs without saving student records.</p>
      </header>

      {error && <Card className="flex-row items-center justify-between p-5"><p role="alert" className="text-sm">{error}</p>
        <Button variant="outline" onClick={() => { resetRun(); setRequest(n => n + 1) }}>Retry</Button></Card>}
      {!simulation && !error && <Card className="p-5 text-sm text-stone-600"><p role="status">Computing the simulation…</p></Card>}

      {simulation && (
        <>
          <Card className="gap-3 p-4">
            <nav aria-label="Simulation stages" className="flex flex-wrap gap-1.5">
              {stages.map((label, index) => (
                <button key={label} type="button" aria-current={stage === index ? "step" : undefined}
                  onClick={() => moveTo(index === 6 ? lastPosition : index)}
                  className="rounded-full border border-stone-200 px-3 py-1.5 text-xs text-stone-700 aria-current:bg-study-lavender aria-current:font-semibold aria-current:text-study-plum">
                  {label}
                </button>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="outline" aria-label="Reset playback" onClick={() => moveTo(0)}><RotateCcw /></Button>
              <Button type="button" size="sm" variant="outline" aria-label="Previous step" disabled={position === 0} onClick={() => moveTo(position - 1)}><ChevronLeft /></Button>
              <Button type="button" size="sm" className="bg-study-plum text-white hover:bg-stone-800" onClick={() => {
                if (playing) setPlaying(false)
                else {
                  if (position === lastPosition) setPosition(0)
                  setPlaying(true)
                }
              }}>{playing ? <><Pause /> Pause</> : <><Play /> {position === lastPosition ? "Replay" : "Play"}</>}</Button>
              <Button type="button" size="sm" variant="outline" aria-label="Next step" disabled={position === lastPosition} onClick={() => moveTo(position + 1)}><ChevronRight /></Button>
              <input type="range" min="0" max={lastPosition} value={position} aria-label="Simulation timeline"
                aria-valuetext={stage === 5 ? `K-means iteration ${activeRound} of ${roundCount}` : stages[stage]}
                onChange={event => moveTo(Number(event.target.value))} className="min-w-24 flex-1 accent-study-plum" />
            </div>
          </Card>

          <div className="space-y-3">
            <h3 className="font-serif text-2xl font-semibold text-stone-900">{headings[stage]}</h3>
            {stage === 0 && <Profiles simulation={simulation} />}
            {stage === 1 && <Rules simulation={simulation} />}
            {stage === 2 && <Comparison simulation={simulation} />}
            {stage === 3 && <Blend simulation={simulation} />}
            {stage >= 4 && (
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <Card className="gap-3 border-[#4d3665] bg-[#241631] p-4 text-white sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif text-lg">PCA cohort map</h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{stage === 5 ? `Iteration ${activeRound} / ${roundCount}` : `${simulation.map.students.length - Number(stage === 4)} students`}</span>
                  </div>
                  <ClusterPlot map={simulation.map} frame={clusterFrame ?? simulation.map.initial} entered={stage >= 5} />
                  <p className="text-xs text-[#dfd2ec]">Dots are students. Crosses are centroids. Both views use the same PCA axes so you can track the movement.</p>
                </Card>
                {stage === 4 && (
                  <Card className="justify-center p-5">
                    <h4 className="font-serif text-xl">Before admission</h4>
                    <p className="text-sm text-stone-600">The cohort has three clusters. In the next step, Nitin joins and K-means recalculates assignments.</p>
                    <Button variant="outline" className="w-fit" onClick={() => moveTo(5)}>Add Nitin <ChevronRight /></Button>
                  </Card>
                )}
                {stage === 5 && clusterFrame && (
                  <Card className="gap-3 p-5">
                    <h4 className="font-serif text-lg">Nitin’s distance to each centroid</h4>
                    <p className="text-xs text-stone-600">The smallest squared distance wins. Each centroid then moves to the mean of its assigned profiles.</p>
                    <p className="font-mono text-xs text-study-plum">d²(x, μ) = Σ (xᵢ − μᵢ)²</p>
                    <div className="flex flex-wrap gap-2">
                      {clusterFrame.distances.map((distance, index) => (
                        <span key={index} className="rounded-lg border border-stone-200 bg-study-paper px-2.5 py-1.5 font-mono text-xs" style={{ borderBottomColor: clusterColors[index] }}>
                          C{index + 1} {value(distance)}
                        </span>
                      ))}
                    </div>
                    <p className="text-sm font-medium">Assigned to C{clusterFrame.assignments.at(-1)! + 1}</p>
                    <h4 className="border-t border-stone-200 pt-2 text-sm font-semibold">Within-cluster error</h4>
                    <InertiaChart frames={simulation.map.frames} round={activeRound} />
                  </Card>
                )}
                {stage === 6 && <Variance simulation={simulation} />}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

function Profiles({ simulation }: { simulation: Simulation }) {
  const { profiles, map } = simulation
  const selectedFeatures = map.features.map((feature, index) => ({ ...feature, index }))
    .filter(({ index }) => map.students[0].vector[index] || map.students.at(-1)!.vector[index])

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {profiles.map((profile, index) => (
          <Card key={profile.name} className={`${index === 0 ? "bg-study-lavender" : "bg-study-sage"} gap-2 p-5`}>
            <h4 className="font-serif text-xl">{profile.name}</h4>
            <p className="text-sm text-stone-700">{profile.branch} · Year {profile.year} · EL marks {profile.average_el_marks}</p>
            <p className="text-xs text-stone-700">{profile.tech_skills.join(" · ")}</p>
            <p className="text-xs text-stone-700">{profile.domain_interests.join(" · ")}</p>
            <p className="text-xs text-stone-700">{profile.programming_languages.join(", ")} · {profile.project_completion_approach.replaceAll("_", " ")} · {profile.commitment_preference.replaceAll("_", " ")}</p>
          </Card>
        ))}
      </div>
      <Card className="gap-2 p-4">
        <h4 className="font-serif text-lg">Turn profiles into vectors</h4>
        <p className="text-xs text-stone-600">Clustering weights each listed skill at 1.5 and each listed interest at 2.0.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead><tr><th className="p-2 text-left">Student</th>{selectedFeatures.map(feature => <th key={feature.index} className="min-w-16 p-2 font-medium">{feature.label}<span className="block font-normal text-stone-600">{feature.kind}</span></th>)}</tr></thead>
            <tbody>
              {[map.students[0], map.students.at(-1)!].map(student => (
                <tr key={student.name}>
                  <th scope="row" className="p-2 text-left">{student.name}</th>
                  {selectedFeatures.map(({ index }) => <td key={index} className="p-1"><span className={`block rounded-md py-1.5 font-mono ${student.vector[index] === 2 ? "bg-study-sage" : student.vector[index] ? "bg-study-lavender" : "bg-study-paper"}`}>{value(student.vector[index], 1)}</span></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function Rules({ simulation }: { simulation: Simulation }) {
  const { match } = simulation
  return (
    <Card className="gap-3 p-5">
      {Object.entries(match.rules).map(([key, score]) => (
        <div key={key} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-2 text-xs sm:grid-cols-[10rem_1fr_2.5rem]">
          <span>{rules[key]}</span><span aria-hidden="true" className="h-2 rounded-full bg-study-lavender"><span className="block h-full rounded-full bg-study-plum" style={{ width: `${score / 24 * 100}%` }} /></span>
          <span className="text-right font-mono">+{score}</span>
        </div>
      ))}
      <p className="border-t border-stone-200 pt-3 text-sm">Total {match.raw_rule_score} points · Rule score <strong>{match.rule_score}/100</strong></p>
      <p className="text-xs text-stone-600">Shared skills and languages · {match.shared_skills.join(", ") || "None"}</p>
      <p className="text-xs text-stone-600">Skills Nitin adds · {match.complementary_skills.join(", ") || "None"}</p>
    </Card>
  )
}

function Comparison({ simulation }: { simulation: Simulation }) {
  const { comparison, mode, jaccard, match } = simulation
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="items-center justify-center border-[#4d3665] bg-[#241631] p-4 text-white">
        {comparison ? <CosineDiagram cosine={comparison.cosine} /> : <p className="text-sm">Gemini embeddings unavailable. The match falls back to rules.</p>}
      </Card>
      <Card className="gap-3 p-5">
        <h4 className="font-serif text-xl">{mode === "local" ? "Local word overlap" : "Gemini embedding similarity"}</h4>
        {comparison && (
          <>
            <p className="text-sm text-stone-600">{comparison.dimensions} dimensions · {value(Math.acos(comparison.cosine) * 180 / Math.PI, 1)}° apart</p>
            <p className="break-words rounded-xl bg-study-paper p-3 font-mono text-xs">cos θ = {value(comparison.dot)} ÷ ({value(comparison.norms[0])} × {value(comparison.norms[1])}) = {value(comparison.cosine, 4)}</p>
            <p className="font-mono text-xs">Similarity = round((cos θ + 1) × 50) = {match.semantic_score}</p>
          </>
        )}
        {mode === "local" && <p className="text-xs text-stone-600">Binary word vectors provide an offline example of the cosine calculation. Choose Gemini to use the matching model.</p>}
        <p className="border-t border-stone-200 pt-3 text-sm"><strong>Skill Jaccard</strong> · {jaccard.shared} shared ÷ {jaccard.union} unique = {value(jaccard.shared / jaccard.union)}</p>
        <p className="text-xs text-stone-600">Jaccard is an extra diagnostic for this demo.</p>
        <details className="text-xs text-stone-600">
          <summary className="cursor-pointer">Profile text used for comparison</summary>
          {match.texts.map((text, index) => <p key={index} className="mt-2 rounded-lg bg-study-paper p-2">{text}</p>)}
        </details>
      </Card>
    </div>
  )
}

function Blend({ simulation }: { simulation: Simulation }) {
  const { match, mode } = simulation
  const effective = match.semantic_score || match.rule_score
  return (
    <Card className="gap-4 border-study-lavender bg-study-lavender p-5 sm:p-7">
      <div className="flex flex-wrap gap-6">
        <div><p className="text-xs text-stone-600">Rule score</p><p className="font-mono text-2xl">{match.rule_score}</p></div>
        <div><p className="text-xs text-stone-600">{mode === "local" ? "Local demo score" : "Semantic score"}</p><p className="font-mono text-2xl">{mode === "unavailable" ? "—" : match.semantic_score}</p></div>
        <div><p className="text-xs text-stone-600">Final match</p><p className="font-mono text-3xl font-semibold text-study-plum">{match.compatibility_score}%</p></div>
      </div>
      <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full bg-white/80">
        <span className="bg-study-plum" style={{ width: `${match.rule_score * 0.65}%` }} />
        <span className="bg-study-fern" style={{ width: `${effective * 0.35}%` }} />
      </div>
      <p className="text-xs text-stone-600">Plum · rules contribution. Green · similarity contribution.</p>
      <p className="break-words font-mono text-sm">round(0.65 × {match.rule_score} + 0.35 × {effective}) = {match.compatibility_score}</p>
      {!match.semantic_score && <p className="text-xs text-stone-600">With no usable similarity score, both terms use the rule score.</p>}
    </Card>
  )
}

function Variance({ simulation }: { simulation: Simulation }) {
  const { map } = simulation
  const [pc, setPc] = useState(0)
  const coordinate = map.students.at(-1)!.point[pc]
  return (
    <Card className="gap-3 p-5">
      <h4 className="font-serif text-xl">Variance captured by PCA</h4>
      {([["Before", map.variance_before], ["After", map.variance_after]] as const).map(([label, shares]) => (
        <div key={label} className="space-y-1.5">
          <p className="flex justify-between text-xs"><strong>{label}</strong><span>PC1 {value(shares[0] * 100, 1)}% · PC2 {value(shares[1] * 100, 1)}%</span></p>
          <div aria-hidden="true" className="flex h-2.5 overflow-hidden rounded-full bg-study-paper">
            <span className="bg-study-plum" style={{ width: `${shares[0] * 100}%` }} />
            <span className="bg-study-fern" style={{ width: `${shares[1] * 100}%` }} />
          </div>
        </div>
      ))}
      <p className="text-xs text-stone-600">Both percentages are recomputed on their own cohort. K-means assigns clusters in the full feature space.</p>
      <div className="space-y-2 border-t border-stone-200 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-serif text-lg">How Nitin gets his coordinates</h4>
          <div role="group" aria-label="Projection axis" className="flex gap-1">
            {[0, 1].map(index => <button key={index} type="button" onClick={() => setPc(index)} aria-pressed={pc === index}
              className="rounded-full border border-stone-200 px-2.5 py-1 text-xs aria-pressed:bg-study-lavender">PC{index + 1}</button>)}
          </div>
        </div>
        <p className="text-xs text-stone-600">Multiply each centered feature by its PCA weight, then add the terms. The three largest terms are shown here.</p>
        <ul className="space-y-1.5">
          {map.projected_terms[pc].map(term => (
            <li key={`${term.kind}:${term.label}`} className="flex flex-wrap justify-between gap-x-3 text-xs">
              <span>{term.label} · {term.kind}</span>
              <span className="font-mono">{value(term.centered)} × {value(term.loading)} = {value(term.contribution)}</span>
            </li>
          ))}
        </ul>
        <p className="rounded-xl bg-study-lavender px-3 py-2 font-mono text-xs">PC{pc + 1} · sum over all features = {value(coordinate)}</p>
      </div>
    </Card>
  )
}
