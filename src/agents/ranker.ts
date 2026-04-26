import { clampScore } from "@/lib/nlp";
import type { CandidateMatch, InterestEvaluation, RankedCandidate } from "@/types";

export function rankCandidates(
  matchedCandidates: CandidateMatch[],
  evaluations: InterestEvaluation[],
): RankedCandidate[] {
  const merged: RankedCandidate[] = matchedCandidates.map((candidate, index) => {
    const interest = evaluations[index];
    const finalScore = clampScore(candidate.matchScore * 0.6 + interest.interestScore * 0.4);

    return {
      ...candidate,
      ...interest,
      finalScore,
      rank: 0,
    };
  });

  return merged
    .sort((a, b) => b.finalScore - a.finalScore)
    .map((candidate, index) => ({
      ...candidate,
      rank: index + 1,
    }));
}

