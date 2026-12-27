const dot = (left, right) => left.reduce((sum, value, i) => sum + value * right[i], 0);

export function projectToTwoComponents(rows) {
  const width = rows[0]?.length ?? 0;
  const means = Array(width).fill(0);
  for (const row of rows) {
    row.forEach((value, i) => { means[i] += value / rows.length; });
  }

  const centered = rows.map(row => row.map((value, i) => value - means[i]));
  const totalVariance = centered.reduce((sum, row) => sum + dot(row, row), 0);
  if (totalVariance < 1e-12) {
    return { points: rows.map(() => [0, 0]), explainedVariance: [0, 0], loadings: [[], []] };
  }

  // Apply XᵀX to a direction without building a feature-by-feature matrix.
  function covarianceProduct(direction) {
    const result = Array(width).fill(0);
    for (const row of centered) {
      const weight = dot(row, direction);
      row.forEach((value, i) => { result[i] += value * weight; });
    }
    return result;
  }

  function normalize(vector, across) {
    const projection = across ? dot(vector, across) : 0;
    const orthogonal = across ? vector.map((value, i) => value - projection * across[i]) : vector;
    const magnitude = Math.sqrt(dot(orthogonal, orthogonal));
    return magnitude > 1e-12 ? orthogonal.map(value => value / magnitude) : null;
  }

  // Repeatable dense seeds avoid favoring one skill or a particular student.
  let seed = 42;
  const directions = [];
  const columns = [];
  for (let component = 0; component < 2; component++) {
    const previous = directions[0];
    const start = Array.from({ length: width }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296 - 0.5;
    });
    let direction = normalize(start, previous);
    for (let iteration = 0; direction && iteration < 250; iteration++) {
      const next = normalize(covarianceProduct(direction), previous);
      const converged = next && 1 - Math.abs(dot(direction, next)) < 1e-12;
      direction = next;
      if (converged) break;
    }
    if (!direction) break;

    const largestLoading = direction.reduce((largest, value) =>
      Math.abs(value) > Math.abs(largest) ? value : largest, 0);
    if (largestLoading < 0) direction = direction.map(value => -value);
    const scores = centered.map(row => dot(row, direction));
    if (dot(scores, scores) / totalVariance < 1e-12) break;
    directions.push(direction);
    columns.push(scores);
  }

  return {
    points: rows.map((_, i) => [columns[0]?.[i] ?? 0, columns[1]?.[i] ?? 0]),
    explainedVariance: [0, 1].map(i => columns[i] ? dot(columns[i], columns[i]) / totalVariance : 0),
    loadings: [directions[0] ?? [], directions[1] ?? []],
  };
}
