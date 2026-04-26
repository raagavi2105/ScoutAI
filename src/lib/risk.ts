import type { RankedCandidate, RiskScore } from "@/types";

export function calculateRiskScore(candidate: RankedCandidate): RiskScore {
  const factors: string[] = [];
  let riskPoints = 0;

  // Interest risk
  if (candidate.interestScore < 50) {
    factors.push("Low interest signal");
    riskPoints += 30;
  } else if (candidate.interestScore < 70) {
    factors.push("Moderate interest");
    riskPoints += 15;
  }

  // Experience risk
  if (candidate.breakdown.experienceFit === "weak") {
    factors.push("Experience mismatch");
    riskPoints += 25;
  } else if (candidate.breakdown.experienceFit === "partial") {
    factors.push("Some experience gap");
    riskPoints += 10;
  }

  // Location risk
  if (candidate.breakdown.locationFit === "weak") {
    factors.push("Location mismatch may cause turnover");
    riskPoints += 15;
  }

  // Skill gaps
  if (candidate.breakdown.missingSkills.length > 2) {
    factors.push(`Missing ${candidate.breakdown.missingSkills.length} key skills`);
    riskPoints += 20;
  }

  // Match quality
  if (candidate.matchScore < 60) {
    factors.push("Lower overall match score");
    riskPoints += 10;
  }

  const percentage = Math.min(100, riskPoints);
  let level: "low" | "medium" | "high" = "low";
  if (percentage > 60) {
    level = "high";
  } else if (percentage > 35) {
    level = "medium";
  }

  return {
    level,
    percentage,
    factors: factors.length ? factors : ["Low risk profile"],
  };
}

