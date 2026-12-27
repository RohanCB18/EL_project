import assert from "node:assert/strict"
import test from "node:test"
import { createProjectDiscoveryIndex } from "./ranking.ts"

const projects = [
  { project_id: 1, title: "Traffic camera", objectives: ["Detect vehicles"], required_skills: ["YOLO", "C++"] },
  { project_id: 2, title: "Pedestrian camera", problem_statement: "Detect vehicles near crossings", tech_stack: ["YOLO"] },
  { project_id: 3, title: "Course portal", tech_stack: ["C#", "Next.js"] },
  { project_id: 4, title: "Campus garden", objectives: null, required_skills: null },
]
const index = createProjectDiscoveryIndex(projects)

test("topic search ranks separate terms across fields and respects the candidate filter", () => {
  const matches = index.search("I want traffic detection with YOLO", projects)
  assert.deepEqual(matches.map(({ project }) => project.project_id), [1, 2])
  assert.deepEqual(new Set(matches[0].matchedTerms), new Set(["traffic", "yolo"]))
  assert.ok(matches[0].score > matches[1].score)
  assert.deepEqual(matches[0].termContributions.map(({ term }) => term), matches[0].matchedTerms)
  const contributionSum = matches[0].termContributions.reduce((sum, term) => sum + term.contribution, 0)
  assert.ok(Math.abs(contributionSum - matches[0].score) < 1e-12)
  assert.deepEqual(index.search("detect vehicles", projects.slice(1)).map(({ project }) => project.project_id), [2])
  assert.deepEqual(index.search("C++", projects).map(({ project }) => project.project_id), [1])
  assert.deepEqual(index.search("Next.js", projects).map(({ project }) => project.project_id), [3])
  assert.deepEqual(index.search("I want a project", projects), [])
})

test("lower-weight terms still contribute beyond the three terms shown in the chart", () => {
  const [match] = index.search("traffic camera detect vehicles YOLO", projects.slice(0, 1))
  assert.equal(match.termContributions.length, 3)
  const shown = match.termContributions.reduce((sum, term) => sum + term.contribution, 0)
  assert.ok(shown > 0 && shown < match.score)
})

test("related projects exclude the current project and unrelated or missing documents", () => {
  const matches = index.related(1)
  assert.deepEqual(matches.map(({ project }) => project.project_id), [2])
  assert.ok(matches[0].matchedTerms.includes("yolo"))
  assert.ok(matches[0].score > 0 && matches[0].score < 1)
  assert.deepEqual(index.related(4), [])
  assert.deepEqual(index.related(999), [])
})
