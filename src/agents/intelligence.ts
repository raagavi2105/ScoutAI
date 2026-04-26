import { callGroqJson } from "@/lib/groq";
import type { CandidateMatch, IntelligenceReport, ParsedJD } from "@/types";

function heuristicIntelligence(candidate: CandidateMatch, parsedJD: ParsedJD): IntelligenceReport {
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  // Analyze strengths
  if (candidate.breakdown.skillMatches.length >= 3) {
    strengths.push(`Strong in ${candidate.breakdown.skillMatches.slice(0, 3).join(", ")}`);
  }
  if (candidate.breakdown.experienceFit === "strong") {
    strengths.push(`${candidate.experience}+ years relevant experience`);
  }
  if (candidate.breakdown.locationFit === "strong") {
    strengths.push(`Located in preferred area: ${candidate.location}`);
  }

  // Analyze weaknesses
  if (candidate.breakdown.missingSkills.length > 0) {
    weaknesses.push(`Missing: ${candidate.breakdown.missingSkills.slice(0, 2).join(", ")}`);
  }
  if (candidate.breakdown.experienceFit === "weak") {
    weaknesses.push(`Experience gap: ${candidate.experience} vs ${parsedJD.minExperience}+ required`);
  }

  const careerTrajectory =
    candidate.experience < 5
      ? "Early-career AI engineer with growth potential"
      : "Experienced engineer looking for senior roles";

  const recommendation =
    candidate.breakdown.skillMatches.length >= 3 && candidate.breakdown.experienceFit !== "weak"
      ? "Strong fit with high growth potential"
      : "Consider with training focus";

  return {
    strengths: strengths.length ? strengths : ["Relevant professional background"],
    weaknesses: weaknesses.length ? weaknesses : ["No significant gaps identified"],
    careerTrajectory,
    recommendation,
  };
}

export async function generateIntelligenceReport(
  candidate: CandidateMatch,
  parsedJD: ParsedJD,
): Promise<IntelligenceReport> {
  const llm = await callGroqJson<IntelligenceReport>([
    {
      role: "system",
      content:
        "Analyze a candidate for a job role. Return strict JSON: strengths (string[]), weaknesses (string[]), careerTrajectory (string), recommendation (string).",
    },
    {
      role: "user",
      content: `Candidate:\n${JSON.stringify({
        name: candidate.name,
        role: candidate.currentRole,
        experience: candidate.experience,
        skills: candidate.skills,
        education: candidate.education,
      })}\n\nJob:\n${JSON.stringify(parsedJD)}`,
    },
  ]);

  if (llm?.strengths?.length && llm.recommendation) {
    return {
      strengths: llm.strengths,
      weaknesses: llm.weaknesses ?? [],
      careerTrajectory: llm.careerTrajectory,
      recommendation: llm.recommendation,
    };
  }

  return heuristicIntelligence(candidate, parsedJD);
}

export {};

