import { rankCandidates } from "@/agents/ranker";
import type { CandidateMatch, InterestEvaluation } from "@/types";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      matchedCandidates?: CandidateMatch[];
      evaluations?: InterestEvaluation[];
    };

    if (!body.matchedCandidates || !body.evaluations) {
      return Response.json({ error: "matchedCandidates and evaluations are required" }, { status: 400 });
    }

    const candidates = rankCandidates(body.matchedCandidates, body.evaluations);
    return Response.json({ candidates });
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
}

