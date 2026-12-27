type ProjectDocument = {
  project_id: number
  title: string
  description?: string | null
  problem_statement?: string | null
  objectives?: string[] | null
  domain?: string | null
  tech_stack?: string[] | null
  required_skills?: string[] | null
}

const stopWords = new Set(
  "a an and are as at be by can for from has how i in is it me my of on or our project projects that the their this to use using want we what with would you".split(" "),
)

function tokenize(text: string) {
  return (text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*(?:\+\+|#)?/gu) ?? [])
    .filter((term) => !stopWords.has(term))
}

export function createProjectDiscoveryIndex<Project extends ProjectDocument>(projects: Project[]) {
  const documents = projects.map((project) => {
    const terms = new Map<string, number>()
    const fields = [
      [2, [project.title, ...(project.required_skills ?? []), ...(project.tech_stack ?? [])]],
      [1, [project.description, project.problem_statement, project.domain, ...(project.objectives ?? [])]],
    ] as const

    for (const [weight, values] of fields) {
      for (const term of tokenize(values.join(" "))) {
        terms.set(term, (terms.get(term) ?? 0) + weight)
      }
    }

    return { project, terms }
  })

  const documentFrequency = new Map<string, number>()
  for (const { terms } of documents) {
    for (const term of terms.keys()) {
      documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1)
    }
  }

  function normalize(weights: Map<string, number>) {
    let squaredLength = 0
    for (const [term, frequency] of weights) {
      const idf = 1 + Math.log((1 + documents.length) / (1 + (documentFrequency.get(term) ?? 0)))
      const weight = (1 + Math.log(frequency)) * idf
      weights.set(term, weight)
      squaredLength += weight * weight
    }
    const length = Math.sqrt(squaredLength)
    for (const [term, weight] of weights) {
      weights.set(term, weight / length)
    }
    return weights
  }

  const vectors = new Map(documents.map(({ project, terms }) => [project.project_id, normalize(terms)]))

  function rank(query: Map<string, number>, candidates: Project[]) {
    return candidates.flatMap((project) => {
      const vector = vectors.get(project.project_id)
      if (!vector) return []

      const matches: [string, number][] = []
      let score = 0
      for (const [term, queryWeight] of query) {
        const projectWeight = vector.get(term)
        if (projectWeight === undefined) continue
        const contribution = queryWeight * projectWeight
        score += contribution
        matches.push([term, contribution])
      }

      if (score === 0) return []
      const termContributions = matches
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([term, contribution]) => ({ term, contribution }))
      const matchedTerms = termContributions.map(({ term }) => term)
      return [{ project, score, matchedTerms, termContributions }]
    }).sort((a, b) => b.score - a.score)
  }

  return {
    search(text: string, candidates: Project[]) {
      const terms = tokenize(text)
      if (terms.length === 0) return []
      return rank(normalize(new Map(terms.map((term) => [term, 1]))), candidates)
    },
    related(projectId: number) {
      const query = vectors.get(projectId)
      if (!query) return []
      return rank(query, projects.filter((project) => project.project_id !== projectId))
        .slice(0, 3)
    },
  }
}
