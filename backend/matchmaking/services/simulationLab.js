import { AiIntelligenceService } from "./aiIntelligence.service.js";
import { SemanticSimilarityService } from "./semanticSimilarity.service.js";
import { projectToTwoComponents } from "./principalComponents.js";
import { fitKMeans, vectorizeStudents } from "./studentClustering.js";

const profile = (name, tech_skills, domain_interests, extra = {}) => ({
  name, usn: `SIM-${name.toUpperCase()}`, tech_skills, domain_interests,
  branch: "CSE", year: 3, programming_languages: ["Python"],
  project_completion_approach: "structured_execution", commitment_preference: "generally_available",
  average_el_marks: 82, bio: "", ...extra,
});

const cohort = [
  profile("Megha", ["PyTorch", "OpenCV", "Python"], ["AI/ML", "Computer Vision"], {
    branch: "AIML", average_el_marks: 97, bio: "Trains computer vision models for campus projects."
  }),
  profile("Asha", ["PyTorch", "Python"], ["AI/ML", "Computer Vision"]),
  profile("Kabir", ["TensorFlow", "Python"], ["AI/ML"]),
  profile("Leela", ["React", "Next.js"], ["Web Development"]),
  profile("Dev", ["React", "FastAPI"], ["Web Development"]),
  profile("Ishaan", ["Next.js", "FastAPI"], ["Web Development"]),
  profile("Tara", ["ESP32", "Arduino"], ["IoT", "Robotics"]),
  profile("Rohan", ["Arduino", "Sensors"], ["IoT", "Robotics"]),
  profile("Diya", ["ESP32", "Sensors"], ["IoT"]),
];

const entrants = {
  hybrid: profile("Nitin", ["React", "FastAPI", "Python"], ["AI/ML", "Web Development"], {
    programming_languages: ["Python", "TypeScript"], average_el_marks: 96,
    bio: "Builds web dashboards for computer vision projects."
  }),
  vision: profile("Nitin", ["PyTorch", "OpenCV", "Python"], ["AI/ML", "Computer Vision"], {
    branch: "AIML", average_el_marks: 96, bio: "Builds computer vision models with PyTorch."
  }),
  iot: profile("Nitin", ["ESP32", "Arduino", "Sensors"], ["IoT", "Robotics"], {
    branch: "ECE", year: 2, programming_languages: ["C++"], average_el_marks: 96,
    project_completion_approach: "rapid_prototyping", bio: "Prototypes connected sensors and robotics systems."
  }),
};

const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);

function tokenVectors(texts) {
  const tokens = texts.map(text => new Set(text.toLowerCase().match(/[a-z0-9]+/g) ?? []));
  const vocabulary = [...new Set(tokens.flatMap(set => [...set]))];
  return tokens.map(set => vocabulary.map(word => Number(set.has(word))));
}

const geminiRuns = new Map();

export function runSimulation(scenario, useGemini) {
  if (typeof scenario !== "string" || !Object.hasOwn(entrants, scenario)) return null;
  if (!useGemini) return simulate(entrants[scenario], false);

  const cached = geminiRuns.get(scenario);
  if (cached && cached.expires > Date.now()) return cached.result;
  const run = { expires: Infinity, result: null };
  run.result = simulate(entrants[scenario], true).finally(() => {
    run.expires = Date.now() + 5 * 60 * 1000;
  });
  geminiRuns.set(scenario, run);
  return run.result;
}

async function simulate(entrant, useGemini) {
  let comparison = null;
  const match = await AiIntelligenceService.calculatePairwiseMatch(cohort[0], entrant, {
    explain: true,
    async scoreText(...texts) {
      const [a, b] = useGemini
        ? await Promise.all(texts.map(text => SemanticSimilarityService.getEmbedding(text)))
        : tokenVectors(texts);
      if (!a?.length || !b?.length || a.length !== b.length) return 0;
      const cosine = Math.max(-1, Math.min(1, SemanticSimilarityService.cosineSimilarity(a, b)));
      const score = Math.round(((cosine + 1) / 2) * 100);
      comparison = {
        cosine, score, dimensions: a.length,
        dot: dot(a, b), norms: [Math.sqrt(dot(a, a)), Math.sqrt(dot(b, b))],
      };
      return score;
    }
  });
  const { student, ...scores } = match;

  const students = [...cohort, entrant];
  const { features, vectors } = vectorizeStudents(students);
  const before = vectors.slice(0, -1);
  const initial = fitKMeans(before, 3);
  const afterPca = projectToTwoComponents(vectors);
  const means = features.map((_, index) => vectors.reduce((sum, row) => sum + row[index], 0) / vectors.length);
  const projectCentroids = centroids => centroids.map(row => {
    const centered = row.map((value, index) => value - means[index]);
    return afterPca.loadings.map(axis => dot(axis, centered));
  });
  const frames = [];
  fitKMeans(vectors, 3, frame => {
    frames.push({ ...frame, centroids: projectCentroids(frame.centroids) });
  });
  const uniqueSkills = entrant.tech_skills;
  const vocabulary = new Set([...cohort[0].tech_skills, ...uniqueSkills]);
  const shared = uniqueSkills.filter(skill => cohort[0].tech_skills.includes(skill)).length;
  const projectedTerms = afterPca.loadings.map(axis => axis
    .map((weight, index) => {
      const centered = vectors.at(-1)[index] - means[index];
      return { ...features[index], centered, loading: weight, contribution: centered * weight };
    })
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
    .slice(0, 3));

  return {
    profiles: [cohort[0], entrant],
    match: scores,
    comparison,
    mode: useGemini ? (comparison ? "gemini" : "unavailable") : "local",
    jaccard: { shared, union: vocabulary.size },
    map: {
      features, students: students.map(({ name }, i) => ({ name, point: afterPca.points[i], vector: vectors[i] })),
      variance_before: projectToTwoComponents(before).explainedVariance,
      variance_after: afterPca.explainedVariance,
      projected_terms: projectedTerms,
      initial: { assignments: initial.assignments, centroids: projectCentroids(initial.centroids) },
      frames,
    },
  };
}
