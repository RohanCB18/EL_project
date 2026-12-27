"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

type Member = {
  usn: string
  name: string
  branch: string
  year: number
  cgpa: number | string | null
  skills: string[] | null
  looking_for_teammates: boolean
  projection_x: number
  projection_y: number
}

export type SkillCluster = {
  cluster_id: number
  name: string
  student_count: number
  top_skills: { skill: string; count: number }[]
  members: Member[]
}

type AxisLoading = { label: string; kind: "skill" | "interest"; weight: number }
export type AxisLoadings = [AxisLoading[], AxisLoading[]]

const colors = ["#634677", "#386653", "#a85442", "#405d88", "#8a672d", "#8d496a"]
const percent = (value: number) => (value * 100).toFixed(1) + "%"

export function SkillMap({ clusters, variance, axisLoadings }: {
  clusters: SkillCluster[]
  variance: [number, number]
  axisLoadings: AxisLoadings
}) {
  const [selection, setSelection] = useState<{ clusterId: number; pointKey?: string } | null>(null)
  const [axis, setAxis] = useState<0 | 1>(0)
  const selected = clusters.find(cluster => cluster.cluster_id === selection?.clusterId)
  const members = selected?.members ?? []
  const collaborators = members.filter(member => member.looking_for_teammates)
  const pc1 = variance[0]
  const pc2 = variance[1]
  const remaining = Math.max(0, 1 - pc1 - pc2)
  const activeLoadings = axisLoadings[axis]
  const hasLoadings = axisLoadings.some(loadings => loadings.length > 0)
  const points = new Map<string, { cluster: SkillCluster; color: string; x: number; y: number; members: Member[] }>()

  clusters.forEach((cluster, index) => {
    for (const member of cluster.members) {
      const x = member.projection_x
      const y = member.projection_y
      const key = [cluster.cluster_id, x.toFixed(8), y.toFixed(8)].join("/")
      const point = points.get(key)
      if (point) point.members.push(member)
      else points.set(key, { cluster, color: colors[index % colors.length], x, y, members: [member] })
    }
  })

  if (points.size === 0) {
    return <Card className="p-6 text-sm text-stone-600">Add student skills or interests to create the map.</Card>
  }

  let extentX = 0
  let extentY = 0
  for (const { x, y } of points.values()) {
    extentX = Math.max(extentX, Math.abs(x))
    extentY = Math.max(extentY, Math.abs(y))
  }
  const scale = Math.min(extentX ? 254 / extentX : Infinity, extentY ? 130 / extentY : Infinity)
  const plotScale = Number.isFinite(scale) ? scale : 1
  const focusedPoint = selection?.pointKey ? points.get(selection.pointKey) : undefined

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card className="gap-4 border-stone-200 bg-white p-4 sm:p-5">
        <p className="text-sm text-stone-600">PCA places students by skill and interest. K-means colors their clusters.</p>
        <div className="rounded-2xl border border-stone-200 bg-study-paper">
          <svg viewBox="0 0 600 340" className="block w-full" role="group" aria-label="PCA student scatter plot">
            <path d="M40 170H560" fill="none" stroke={hasLoadings && axis === 0 ? "#594269" : "#a495a0"} strokeDasharray="5 5" />
            <path d="M300 26V314" fill="none" stroke={hasLoadings && axis === 1 ? "#375746" : "#a495a0"} strokeDasharray="5 5" />
            <text x="548" y="159" textAnchor="end" className="fill-stone-600 text-[17px]">PC1</text>
            <text x="310" y="40" className="fill-stone-600 text-[17px]">PC2</text>
            {[...points].map(([key, point]) => {
              const onSelect = () => setSelection({ clusterId: point.cluster.cluster_id, pointKey: key })
              const label = point.members.length === 1 ? point.members[0].name : `${point.members.length} students at the same position`
              const isFocused = selection?.pointKey === key
              return (
                <g
                  key={key}
                  role="button"
                  tabIndex={0}
                  aria-label={`${label}, ${point.cluster.name}`}
                  aria-pressed={isFocused}
                  onClick={onSelect}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      onSelect()
                    }
                  }}
                  transform={`translate(${300 + point.x * plotScale} ${170 - point.y * plotScale})`}
                  className="group cursor-pointer outline-none"
                >
                  <circle r="13" fill="transparent" />
                  <circle r={point.members.length > 1 ? 9 : 6.5} fill={point.color} stroke="white" strokeWidth="2"
                    opacity={selected && selected.cluster_id !== point.cluster.cluster_id ? 0.27 : 1} />
                  <circle r="12" fill="none" stroke={point.color} strokeWidth="2"
                    className={isFocused ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"} />
                  <title>{label}</title>
                </g>
              )
            })}
          </svg>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Select a cluster">
          <button type="button" onClick={() => setSelection(null)} aria-pressed={!selected}
            className="rounded-full border border-stone-200 px-3 py-1.5 text-xs aria-pressed:bg-study-lavender aria-pressed:text-study-plum">
            All clusters
          </button>
          {clusters.map((cluster, index) => (
            <button key={cluster.cluster_id} type="button" aria-pressed={selected?.cluster_id === cluster.cluster_id}
              onClick={() => setSelection({ clusterId: cluster.cluster_id })}
              className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-3 py-1.5 text-left text-xs aria-pressed:bg-study-lavender aria-pressed:text-study-plum">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: colors[index % colors.length] }} />
              <span>{cluster.name} <span className="text-stone-600">({cluster.student_count})</span></span>
            </button>
          ))}
        </div>
        <div className="space-y-2 border-t border-stone-100 pt-3">
          <h3 className="text-sm font-semibold text-stone-900">Variance explained</h3>
          {pc1 + pc2 > 0 ? (
            <>
              <div aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-stone-200">
                <span className="bg-study-plum" style={{ width: percent(pc1) }} />
                <span className="bg-study-fern" style={{ width: percent(pc2) }} />
              </div>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                <span className="text-study-plum">PC1 {percent(pc1)}</span>
                <span className="text-study-fern">PC2 {percent(pc2)}</span>
                <span>Outside map {percent(remaining)}</span>
              </p>
            </>
          ) : <p className="text-xs text-stone-600">These profiles have identical skill and interest vectors.</p>}
        </div>
        {hasLoadings && (
          <section aria-labelledby="axis-drivers" className="space-y-3 border-t border-stone-100 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="axis-drivers" className="text-sm font-semibold text-stone-900">What shapes each axis?</h3>
              <div role="group" aria-label="Principal component" className="flex gap-1 rounded-full bg-study-paper p-1">
                {([0, 1] as const).map(index => (
                  <button key={index} type="button" aria-pressed={axis === index} onClick={() => setAxis(index)}
                    className="rounded-full px-3 py-1 text-xs text-stone-600 aria-pressed:bg-study-lavender aria-pressed:font-semibold aria-pressed:text-study-plum">
                    PC{index + 1}
                  </button>
                ))}
              </div>
            </div>
            {activeLoadings.length > 0 ? (
              <>
                <p className="text-xs text-stone-600">
                  {axis === 0 ? "Negative weights pull left. Positive weights pull right." : "Negative weights pull down. Positive weights pull up."}
                </p>
                <ul className="space-y-2">
                  {activeLoadings.map(({ label, kind, weight }) => (
                    <li key={`${kind}:${label}`} className="grid grid-cols-[minmax(0,1fr)_minmax(4rem,1fr)_3rem] items-center gap-2 text-xs">
                      <span className="break-words text-stone-800">{label} <span className="text-stone-600">· {kind}</span></span>
                      <span aria-hidden="true" className="relative h-2 rounded-full bg-study-paper before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-stone-400">
                        <span className={`absolute inset-y-0 rounded-full ${weight < 0 ? "right-1/2 bg-study-fern" : "left-1/2 bg-study-plum"}`}
                          style={{ width: percent(Math.abs(weight) / 2) }} />
                      </span>
                      <span className="text-right font-medium tabular-nums">{weight >= 0 ? "+" : "−"}{Math.abs(weight).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : <p className="text-xs text-stone-600">This axis captures no additional variation.</p>}
          </section>
        )}
      </Card>

      <Card className="gap-4 self-start border-stone-200 bg-white p-4 sm:p-5">
        {selected ? (
          <>
            <div>
              <h3 className="font-serif text-xl text-stone-900">{selected.name}</h3>
              <p className="mt-1 text-xs text-stone-600">{selected.student_count} students · {collaborators.length} open to teammates</p>
            </div>
            {focusedPoint && (
              <div className="rounded-xl bg-study-lavender p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <p className="text-xs font-semibold text-study-plum">Selected point</p>
                  <p className="text-xs tabular-nums text-stone-600">PC1 {focusedPoint.x.toFixed(2)} · PC2 {focusedPoint.y.toFixed(2)}</p>
                </div>
                <ul className="mt-1 space-y-1 text-sm text-stone-800">
                  {focusedPoint.members.map(member => <li key={member.usn}>{member.name} · {member.branch}</li>)}
                </ul>
              </div>
            )}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-stone-900">Top skills</h4>
              {selected.top_skills.length === 0 && <p className="text-xs text-stone-600">No skills listed.</p>}
              {selected.top_skills.map(({ skill, count }) => (
                <div key={skill}>
                  <p className="flex justify-between gap-2 text-xs text-stone-700"><span>{skill}</span><span>{count}/{selected.student_count}</span></p>
                  <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-study-sage">
                    <div className="h-full rounded-full bg-study-fern" style={{ width: percent(count / selected.student_count) }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-stone-900">Open to teammates</h4>
              {collaborators.length > 0 ? (
                <ul className="max-h-52 divide-y divide-stone-100 overflow-auto rounded-xl bg-study-paper px-3 text-sm">
                  {collaborators.map(member => (
                    <li key={member.usn} className="py-2">
                      <span className="font-medium text-stone-900">{member.name}</span>
                      <span className="block text-xs text-stone-600">{member.branch} · Year {member.year}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-xs text-stone-600">Nobody in this cluster is currently looking.</p>}
              <details className="text-xs text-stone-600">
                <summary className="cursor-pointer py-1">All cluster members</summary>
                <ul className="max-h-52 space-y-2 overflow-auto pt-1">
                  {members.map(member => (
                    <li key={member.usn}>
                      <span className="font-medium text-stone-900">{member.name}</span> · {member.branch} · Year {member.year}
                      {member.cgpa != null && ` · CGPA ${member.cgpa}`}
                      {!!member.skills?.length && <span className="block">{member.skills.slice(0, 4).join(", ")}</span>}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </>
        ) : <p className="text-sm text-stone-600">Select a cluster or student to see skills and collaborators.</p>}
      </Card>
    </div>
  )
}
