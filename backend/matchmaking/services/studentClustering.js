export const normalizeList = (values) => Array.isArray(values)
  ? values.map(value => value ? String(value).trim().toLowerCase() : "").filter(Boolean)
  : [];

export function vectorizeStudents(students) {
  const skills = [...new Set(students.flatMap(student => normalizeList(student.tech_skills)))];
  const interests = [...new Set(students.flatMap(student => normalizeList(student.domain_interests)))];
  const features = [
    ...skills.map(label => ({ label, kind: "skill", weight: 1.5 })),
    ...interests.map(label => ({ label, kind: "interest", weight: 2 })),
  ];
  const vectors = students.map(student => {
    const declaredSkills = new Set(normalizeList(student.tech_skills));
    const declaredInterests = new Set(normalizeList(student.domain_interests));
    return features.map(({ label, kind, weight }) =>
      (kind === "skill" ? declaredSkills : declaredInterests).has(label) ? weight : 0);
  });
  return { features, vectors };
}

function distanceSquared(row, centroid) {
  return row.reduce((sum, value, i) => sum + (value - centroid[i]) ** 2, 0);
}

export function fitKMeans(vectors, k, onIteration) {
  const count = Math.min(k, vectors.length);
  const step = Math.floor(vectors.length / count);
  let centroids = Array.from({ length: count }, (_, i) => [...vectors[i * step]]);
  let assignments = [];

  for (let iteration = 1; iteration <= 10; iteration++) {
    const prior = centroids;
    const sums = centroids.map(row => row.map(() => 0));
    const counts = centroids.map(() => 0);
    assignments = vectors.map(row => {
      let closest = 0;
      let distance = Infinity;
      centroids.forEach((centroid, index) => {
        const candidate = distanceSquared(row, centroid);
        if (candidate < distance) {
          closest = index;
          distance = candidate;
        }
      });
      counts[closest]++;
      row.forEach((value, j) => { sums[closest][j] += value; });
      return closest;
    });
    centroids = sums.map((row, i) => counts[i] ? row.map(value => value / counts[i]) : prior[i]);
    if (onIteration) {
      onIteration({
        iteration, assignments, centroids,
        distances: prior.map(centroid => distanceSquared(vectors.at(-1), centroid)),
        inertia: vectors.reduce((sum, row, i) => sum + distanceSquared(row, centroids[assignments[i]]), 0),
      });
    }
  }
  return { centroids, assignments };
}
