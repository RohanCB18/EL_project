import assert from "node:assert/strict";
import test from "node:test";
import { projectToTwoComponents } from "./principalComponents.js";

test("PCA centers scores, preserves dominant axes and explains their variance", () => {
  const rows = [[9, 10, 8], [1, 10, 8], [5, 12, 8], [5, 8, 8], [5, 10, 9], [5, 10, 7]];
  const result = projectToTwoComponents(rows);
  const near = (value, expected) => assert.ok(Math.abs(value - expected) < 0.0001);
  near(result.points[0][0], 4);
  near(result.points[0][1], 0);
  near(result.points[2][1], 2);
  near(result.explainedVariance[0], 16 / 21);
  near(result.explainedVariance[1], 4 / 21);
  near(result.loadings[0][0], 1);
  near(result.loadings[1][1], 1);
  near(result.loadings[0][1], 0);
  near(result.loadings[1][0], 0);
  assert.deepEqual(projectToTwoComponents(rows), result);
});

test("PCA handles constant, empty, and rank-one data without invented distances", () => {
  assert.deepEqual(projectToTwoComponents([]), { points: [], explainedVariance: [0, 0], loadings: [[], []] });
  assert.deepEqual(projectToTwoComponents([[2, 4], [2, 4]]), {
    points: [[0, 0], [0, 0]], explainedVariance: [0, 0], loadings: [[], []]
  });
  const rankOne = projectToTwoComponents([[1, 2], [2, 4], [3, 6]]);
  assert.ok(rankOne.points.every(point => point[1] === 0));
  assert.ok(Math.abs(rankOne.explainedVariance[0] - 1) < 1e-12);
  assert.equal(rankOne.explainedVariance[1], 0);
  assert.deepEqual(rankOne.loadings[1], []);
});

test("Signed loadings reconstruct the score along the displayed axis", () => {
  const { points, loadings } = projectToTwoComponents([[0, 4], [2, 0], [1, 2]]);
  const [weightX, weightY] = loadings[0];
  assert.ok(weightX < 0 && weightY > 0);
  assert.ok(Math.abs(weightX ** 2 + weightY ** 2 - 1) < 1e-12);
  assert.ok(Math.abs(points[0][0] - (-weightX + 2 * weightY)) < 1e-12);
});
