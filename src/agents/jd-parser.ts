import { callGroqJson } from "@/lib/groq";
import { normalizeText } from "@/lib/nlp";
import type { ParsedJD } from "@/types";

const SKILL_HINTS = [
  // AI / ML
  "python", "llms", "nlp", "rag", "pytorch", "tensorflow", "mlops",
  "langchain", "langgraph", "prompt engineering", "computer vision",
  "recommendation systems", "statistics", "a/b testing", "fine-tuning",
  "generative ai", "agentic",
  // Backend / Infrastructure
  "fastapi", "django", "node.js", "typescript", "java", "golang", "go",
  "grpc", "rest", "graphql", "microservices", "api",
  // Data
  "sql", "postgres", "postgresql", "mongodb", "redis", "elasticsearch",
  "kafka", "spark", "airflow", "data engineering", "vector db", "vector database",
  // Cloud / DevOps
  "docker", "kubernetes", "k8s", "aws", "gcp", "azure", "ci/cd", "terraform",
];

function inferRole(jd: string): string {
  const lowered = normalizeText(jd);
  const titleLine = jd
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0 && !/^(skills?|experience|location|responsibilities?)\s*:/i.test(line));

  if (titleLine && titleLine.length <= 80) {
    return titleLine;
  }

  if (lowered.includes("ml research engineer")) {
    return "ML Research Engineer";
  }
  if (lowered.includes("founding engineer")) {
    return "Founding Engineer - Machine Learning";
  }
  if (lowered.includes("backend engineer")) {
    return "Backend Engineer";
  }
  if (lowered.includes("automation tester")) {
    return "Automation Tester";
  }
  if (lowered.includes("program manager")) {
    return "Program Manager";
  }
  if (lowered.includes("product designer")) {
    return "Product Designer";
  }
  if (lowered.includes("ml engineer") || lowered.includes("machine learning engineer")) {
    return "ML Engineer";
  }
  if (lowered.includes("data scientist")) {
    return "Data Scientist";
  }
  if (lowered.includes("nlp")) {
    return "NLP Engineer";
  }
  if (lowered.includes("mlops")) {
    return "MLOps Engineer";
  }
  return "AI Engineer";
}

function inferExperience(jd: string): number {
  // Handle ranges: "1-4 years", "3–8 years", "3 to 8 years"
  const rangeMatch = jd.match(/(\d+)\s*[-–to]+\s*\d+\s*(?:years?|yrs?)/i);
  if (rangeMatch) return Number(rangeMatch[1]);
  // Handle "3+ years", "3 years"
  const simpleMatch = jd.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/i);
  return simpleMatch ? Number(simpleMatch[1]) : 2;
}

function inferLocation(jd: string): string {
  if (/remote/i.test(jd)) {
    return "Hyderabad";
  }

  const cityMatch = jd.match(
    /(Bangalore|Hyderabad|Chennai|Pune|Mumbai|Delhi|Coimbatore|Kochi|Noida|San Francisco|Mountain View|New York|Seattle|Austin|Boston)/i,
  );

  return cityMatch?.[1] ?? "Hyderabad";
}

function normalizeLocationValue(value: unknown, fallback: string): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  if (Array.isArray(value)) {
    const firstString = value.find((item): item is string => typeof item === "string" && item.trim().length > 0);
    return firstString?.trim() || fallback;
  }

  if (value && typeof value === "object") {
    const candidate = value as Record<string, unknown>;
    const preferredKeys = ["location", "city", "label", "name", "value", "text"];
    for (const key of preferredKeys) {
      const item = candidate[key];
      if (typeof item === "string" && item.trim()) {
        return item.trim();
      }
    }
  }

  return fallback;
}

function inferSkills(jd: string): string[] {
  const lowered = normalizeText(jd);
  return SKILL_HINTS.filter((skill) => lowered.includes(skill)).map((skill) =>
    skill
      .split(" ")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
  );
}

export async function parseJD(jd: string): Promise<ParsedJD> {
  const llmResult = await callGroqJson<{
    role?: string;
    skills?: string[];
    minExperience?: number;
    location?: string;
  }>([
    {
      role: "system",
      content:
        "Extract hiring requirements from a job description. Return strict JSON with role, skills, minExperience, location.",
    },
    {
      role: "user",
      content: jd,
    },
  ], "parser");

  if (llmResult?.role && llmResult.skills?.length) {
    return {
      role: llmResult.role,
      skills: llmResult.skills,
      minExperience: llmResult.minExperience ?? inferExperience(jd),
      location: normalizeLocationValue(llmResult.location, inferLocation(jd)),
      rawText: jd,
    };
  }

  return {
    role: inferRole(jd),
    skills: inferSkills(jd),
    minExperience: inferExperience(jd),
    location: inferLocation(jd),
    rawText: jd,
  };
}

