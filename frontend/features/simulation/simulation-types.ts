type Profile = {
  name: string
  branch: string
  year: number
  tech_skills: string[]
  domain_interests: string[]
  programming_languages: string[]
  project_completion_approach: string
  commitment_preference: string
  average_el_marks: number
}

export type Frame = { assignments: number[]; centroids: number[][] }

export type Simulation = {
  profiles: [Profile, Profile]
  match: {
    rules: Record<string, number>
    raw_rule_score: number
    rule_score: number
    semantic_score: number
    compatibility_score: number
    shared_skills: string[]
    complementary_skills: string[]
    texts: [string, string]
  }
  comparison: { cosine: number; dimensions: number; dot: number; norms: [number, number] } | null
  mode: "local" | "gemini" | "unavailable"
  jaccard: { shared: number; union: number }
  map: {
    students: { name: string; point: number[]; vector: number[] }[]
    features: { label: string; kind: string; weight: number }[]
    variance_before: number[]
    variance_after: number[]
    projected_terms: { label: string; kind: string; centered: number; loading: number; contribution: number }[][]
    initial: Frame
    frames: (Frame & { iteration: number; inertia: number; distances: number[] })[]
  }
}
