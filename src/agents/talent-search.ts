import { clampScore, cosineLikeSimilarity } from "@/lib/nlp";
import type { CandidateMatch, CandidateProfile, ParsedJD } from "@/types";

// Normalise a skill string for comparison
function normalizeSkill(s: string): string {
  return s.toLowerCase().trim()
    .replace(/[^a-z0-9/. ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Synonym clusters — any skill in a group is treated as equivalent
const SYNONYM_CLUSTERS: string[][] = [
  ["postgres", "postgresql", "pg"],
  ["mongodb", "mongo"],
  ["vector db", "vector database", "vector databases", "pinecone", "weaviate", "chroma", "chromadb"],
  ["llms", "llm", "large language models", "generative ai", "genai"],
  ["langchain", "lang chain"],
  ["langgraph", "lang graph"],
  ["kubernetes", "k8s"],
  ["aws", "amazon web services"],
  ["gcp", "google cloud", "google cloud platform"],
  ["node.js", "nodejs", "node"],
  ["golang", "go"],
  ["ci/cd", "cicd", "github actions", "gitlab ci"],
  ["rest", "rest api", "rest apis", "restful"],
  ["mlops", "ml ops"],
  ["data engineering", "data pipelines", "etl"],
  ["rag", "retrieval augmented generation", "retrieval-augmented generation"],
  ["fine-tuning", "finetuning", "fine tuning"],
];

// Map every alias → canonical (first element in cluster)
const SYNONYM_MAP = new Map<string, string>();
for (const cluster of SYNONYM_CLUSTERS) {
  const canonical = cluster[0];
  for (const alias of cluster) {
    SYNONYM_MAP.set(alias, canonical);
  }
}

function canonicalize(skill: string): string {
  const n = normalizeSkill(skill);
  return SYNONYM_MAP.get(n) ?? n;
}

function getExperienceFit(minExperience: number, candidateExperience: number): "strong" | "partial" | "weak" {
  if (candidateExperience >= minExperience) return "strong";
  if (candidateExperience + 1 >= minExperience) return "partial";
  return "weak";
}

function normalizeLocation(value: unknown): string {
  if (typeof value === "string") return value.trim().toLowerCase();
  if (Array.isArray(value)) {
    const first = value.find((i): i is string => typeof i === "string" && i.trim().length > 0);
    return first?.trim().toLowerCase() ?? "";
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    for (const key of ["location", "city", "label", "name", "value", "text"]) {
      const item = obj[key];
      if (typeof item === "string" && item.trim()) return item.trim().toLowerCase();
    }
  }
  return String(value ?? "").trim().toLowerCase();
}

function getLocationFit(jdLocation: unknown, candidateLocation: unknown): "strong" | "partial" | "weak" {
  const jd = normalizeLocation(jdLocation);
  const cd = normalizeLocation(candidateLocation);
  if (!jd || jd === "any" || jd === "remote" || jd === "not specified") return "partial";
  if (jd === cd) return "strong";
  // partial if either mentions remote or the cities overlap in a multi-city JD
  if (jd.includes(cd) || cd.includes(jd)) return "strong";
  return "weak";
}

export function searchCandidates(
  parsedJD: ParsedJD,
  pool: CandidateProfile[],
  limit = 20,
): CandidateMatch[] {
  const jdBlob = `${parsedJD.role} ${parsedJD.skills.join(" ")} ${parsedJD.rawText}`;

  // Canonicalize JD skills once
  const jdSkillsCanon = parsedJD.skills.map(canonicalize);

  return pool
    .map((candidate) => {
      const similarity = cosineLikeSimilarity(jdBlob, `${candidate.currentRole} ${candidate.resumeText} ${candidate.skills.join(" ")}`);

      // Canonicalize candidate skills
      const candSkillsCanon = candidate.skills.map(canonicalize);

      const skillMatches = parsedJD.skills.filter((jdSkill) => {
        const canon = canonicalize(jdSkill);
        return candSkillsCanon.includes(canon);
      });

      const missingSkills = parsedJD.skills.filter((jdSkill) => {
        const canon = canonicalize(jdSkill);
        return !candSkillsCanon.includes(canon);
      });

      const skillRatio = parsedJD.skills.length ? skillMatches.length / parsedJD.skills.length : 0.5;
      const experienceFit = getExperienceFit(parsedJD.minExperience, candidate.experience);
      const locationFit = getLocationFit(parsedJD.location, candidate.location);

      const score =
        similarity * 50 +
        skillRatio * 35 +
        (experienceFit === "strong" ? 10 : experienceFit === "partial" ? 6 : 2) +
        (locationFit === "strong" ? 5 : locationFit === "partial" ? 3 : 1);

      return {
        ...candidate,
        similarity,
        matchScore: clampScore(score),
        breakdown: {
          skillMatches,
          missingSkills,
          experienceFit,
          locationFit,
          notes: [
            `Role fit: ${candidate.currentRole} vs ${parsedJD.role}`,
            `Experience: ${candidate.experience} years (target ${parsedJD.minExperience}+).`,
          ],
        },
      } satisfies CandidateMatch;
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}
