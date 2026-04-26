import { evaluateInterest } from "@/agents/interest-agent";
import type { CandidateMatch, ParsedJD } from "@/types";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      candidate?: CandidateMatch;
      parsedJD?: ParsedJD;
    };

    if (!body.candidate || !body.parsedJD) {
      return Response.json({ error: "candidate and parsedJD are required" }, { status: 400 });
    }

    const evaluation = await evaluateInterest(body.candidate, body.parsedJD);
    return Response.json({ evaluation });
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
}

