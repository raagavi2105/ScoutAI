import { evaluateInterest } from "@/agents/interest-agent";
import { parseJD } from "@/agents/jd-parser";
import { rankCandidates } from "@/agents/ranker";
import { searchCandidates } from "@/agents/talent-search";
import { resolveCandidatePool } from "@/lib/candidate-store";
import { generateIntelligenceReport } from "@/agents/intelligence";
import { calculateRiskScore } from "@/lib/risk";
import type { PipelineRequest, PipelineResult } from "@/types";

function elapsed(start: number): number {
  return Date.now() - start;
}

export async function runPipeline(input: PipelineRequest): Promise<PipelineResult> {
  const trace: PipelineResult["trace"] = [];

  const parseStart = Date.now();
  const parsedJD = await parseJD(input.jd);
  trace.push({ step: "Parsing JD", ms: elapsed(parseStart) });

  const searchStart = Date.now();
  const pool = resolveCandidatePool(input.candidates);
  const matched = searchCandidates(parsedJD, pool, input.topK ?? 20);
  trace.push({ step: "Searching Talent", ms: elapsed(searchStart) });

  const interestStart = Date.now();
  const evaluations = await Promise.all(matched.map((candidate) => evaluateInterest(candidate, parsedJD)));
  trace.push({ step: "Evaluating Interest", ms: elapsed(interestStart) });

  const rankStart = Date.now();
  const candidates = rankCandidates(matched, evaluations);
  trace.push({ step: "Ranking Candidates", ms: elapsed(rankStart) });

  const intelligenceStart = Date.now();
  const withIntelligence = await Promise.all(
    candidates.map(async (candidate) => ({
      ...candidate,
      intelligenceReport: await generateIntelligenceReport(candidate, parsedJD),
      riskScore: calculateRiskScore(candidate),
    })),
  );
  trace.push({ step: "Generating Intelligence", ms: elapsed(intelligenceStart) });

  const candidatesWithAll = withIntelligence;

  const locationCounter = new Map<string, number>();
  for (const candidate of candidatesWithAll) {
    locationCounter.set(candidate.location, (locationCounter.get(candidate.location) ?? 0) + 1);
  }

  const talentMap = [...locationCounter.entries()]
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count);

  return {
    parsedJD,
    candidates: candidatesWithAll,
    talentMap,
    trace,
  };
}

