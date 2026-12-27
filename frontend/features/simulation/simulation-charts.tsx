import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { Frame, Simulation } from "./simulation-types"

export const clusterColors = ["#ac83e9", "#47d9b0", "#f9ab72"]
export const value = (number: number, digits = 2) => number.toFixed(digits)

export function CosineDiagram({ cosine }: { cosine: number }) {
  const angle = Math.acos(cosine)
  const tip = (length: number) => [160 + length * cosine, 126 - length * Math.sin(angle)]
  const [x, y] = tip(93)
  const [arcX, arcY] = tip(40)
  return (
    <svg viewBox="0 0 300 156" className="w-full max-w-sm" role="img" aria-label={`Angle between profile vectors is ${value(angle * 180 / Math.PI, 1)} degrees`}>
      <circle cx="160" cy="126" r="93" stroke="#55445f" fill="none" strokeDasharray="4 5" />
      <path d="M54 126H265M160 24V144" stroke="#6e5b85" fill="none" />
      <path d={`M200 126 A40 40 0 0 0 ${arcX} ${arcY}`} fill="none" stroke="#f9ab72" strokeWidth="2" />
      <path d={`M160 126L${x} ${y}`} stroke="#47d9b0" strokeWidth="3" />
      <path d="M160 126H253" stroke="#ac83e9" strokeWidth="3" />
      <circle cx={x} cy={y} r="4" fill="#47d9b0" />
      <circle cx="253" cy="126" r="4" fill="#ac83e9" />
      <text x="245" y="145" textAnchor="end" fill="#ac83e9" fontSize="12">Megha</text>
      <text x={x} y={y - 12} textAnchor="middle" fill="#47d9b0" fontSize="12">Nitin</text>
    </svg>
  )
}

export function ClusterPlot({ map, frame, entered }: { map: Simulation["map"]; frame: Frame; entered: boolean }) {
  const coordinates = [...map.students.map(student => student.point), ...map.initial.centroids, ...map.frames.flatMap(frame => frame.centroids)]
  const horizontal = Math.max(0.1, ...coordinates.map(point => Math.abs(point[0])))
  const vertical = Math.max(0.1, ...coordinates.map(point => Math.abs(point[1])))
  const scale = Math.min(245 / horizontal, 120 / vertical)
  const position = ([x, y]: number[]) => ({ transform: `translate(${280 + x * scale}px, ${145 - y * scale}px)` })

  return (
    <svg viewBox="0 0 560 294" className="w-full rounded-2xl bg-[#181024]" role="img" aria-label="PCA map of sample students and moving K-means centroids">
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${40 + i * 40} 21v246`} stroke="#352649" />)}
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M20 ${25 + i * 40}h520`} stroke="#352649" />)}
      <path d="M20 145h520 M280 20v250" stroke="#807092" fill="none" strokeDasharray="4 4" />
      <text x="530" y="135" fill="#c8b8df" fontSize="12">PC1</text>
      <text x="289" y="31" fill="#c8b8df" fontSize="12">PC2</text>
      {frame.centroids.map((point, index) => (
        <g key={index} style={position(point)} className="transition-transform duration-500 motion-reduce:transition-none">
          <circle r="17" fill={clusterColors[index]} fillOpacity="0.16" stroke={clusterColors[index]} strokeDasharray="3 3" />
          <path d="M-7 0H7 M0 -7V7" stroke={clusterColors[index]} strokeWidth="2" />
          <text x="13" y="-13" fill={clusterColors[index]} fontSize="11">C{index + 1}</text>
        </g>
      ))}
      {map.students.map((student, index) => {
        const isEntrant = index === map.students.length - 1
        const color = clusterColors[frame.assignments[index]] ?? "#fff"
        return (
          <g key={student.name} style={position(student.point)} opacity={isEntrant && !entered ? 0 : 1}
            className="transition-opacity duration-500 motion-reduce:transition-none">
            <circle r={isEntrant ? 7 : 5} fill={color} stroke={isEntrant ? "white" : "#181024"} strokeWidth="2" className="transition-colors duration-500 motion-reduce:transition-none" />
            {(isEntrant || index === 0) && <text x={student.point[0] > horizontal * 0.7 ? -9 : 9} y="16" textAnchor={student.point[0] > horizontal * 0.7 ? "end" : "start"} fill="white" fontSize="13">{student.name}</text>}
            <title>{`${student.name} · ${isEntrant && !entered ? "Awaiting admission" : `Cluster ${frame.assignments[index] + 1}`}`}</title>
          </g>
        )
      })}
    </svg>
  )
}

export function InertiaChart({ frames, round }: { frames: Simulation["map"]["frames"]; round: number }) {
  return (
    <div className="h-40 w-full" role="img" aria-label="Within-cluster sum of squared distances by iteration">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={frames.slice(0, round)} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid strokeDasharray="3 4" stroke="#ded1e8" />
          <XAxis dataKey="iteration" type="number" domain={[1, 10]} ticks={[1, 3, 5, 7, 10]} tick={{ fontSize: 11 }} />
          <YAxis domain={[0, "auto"]} tick={{ fontSize: 11 }} />
          <Tooltip formatter={n => value(Number(n))} labelFormatter={n => `Iteration ${n}`} />
          <Line dataKey="inertia" name="Within-cluster SSE" type="linear" stroke="#694b82" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
