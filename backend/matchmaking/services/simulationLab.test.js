import assert from "node:assert/strict";
import test from "node:test";
import { runSimulation } from "./simulationLab.js";
import { SemanticSimilarityService } from "./semanticSimilarity.service.js";

test("the local demo reproduces the rule totals, blend and K-means updates", async () => {
  const lab = await runSimulation("hybrid", false);
  const { match, comparison, map } = lab;
  assert.deepEqual(lab.profiles.map(profile => profile.name), ["Megha", "Nitin"]);
  assert.equal(match.rule_score, 78);
  assert.equal(match.raw_rule_score, Object.values(match.rules).reduce((a, b) => a + b, 0));
  assert.ok(Math.abs(comparison.cosine - comparison.dot / (comparison.norms[0] * comparison.norms[1])) < 1e-12);
  assert.equal(match.compatibility_score, Math.round(0.65 * match.rule_score + 0.35 * match.semantic_score));
  assert.equal(map.students.length, 10);
  assert.equal(map.initial.assignments.length, 9);
  assert.equal(map.frames.length, 10);
  for (const [i, frame] of map.frames.entries()) {
    assert.equal(frame.assignments.at(-1), frame.distances.indexOf(Math.min(...frame.distances)));
    if (i) assert.ok(frame.inertia <= map.frames[i - 1].inertia + 1e-10);
  }
  const alternative = await runSimulation("iot", false);
  assert.ok(alternative.match.rule_score < match.rule_score);
  assert.notDeepEqual(alternative.map.students.at(-1).point, map.students.at(-1).point);
  for (const terms of map.projected_terms) {
    assert.ok(terms.every(term => term.contribution === term.centered * term.loading));
  }
  assert.equal(await runSimulation("__proto__", false), null);
});

test("Gemini uses the same score scale, and missing embeddings fall back to rules", async t => {
  const embed = t.mock.method(SemanticSimilarityService, "getEmbedding", async () => [1, 0]);
  const live = await runSimulation("vision", true);
  assert.equal(live.mode, "gemini");
  assert.equal(live.match.semantic_score, 100);
  await runSimulation("vision", true);
  assert.equal(embed.mock.callCount(), 2);
  embed.mock.mockImplementation(async () => null);
  const missing = await runSimulation("iot", true);
  assert.equal(missing.mode, "unavailable");
  assert.equal(missing.comparison, null);
  assert.equal(missing.match.compatibility_score, missing.match.rule_score);
});
