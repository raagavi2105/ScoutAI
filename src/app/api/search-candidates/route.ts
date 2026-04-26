import { parseJD } from "@/agents/jd-parser";
import { searchCandidates } from "@/agents/talent-search";
import { resolveCandidatePool } from "@/lib/candidate-store";
import type { CandidateInput, ParsedJD } from "@/types";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      parsedJD?: ParsedJD;
      jd?: string;
      limit?: number;
      candidates?: CandidateInput[];
    };

    const parsedJD = body.parsedJD ?? (body.jd ? await parseJD(body.jd) : null);
    if (!parsedJD) {
      return Response.json({ error: "parsedJD or jd is required" }, { status: 400 });
    }

    const pool = resolveCandidatePool(body.candidates);
    const candidates = searchCandidates(parsedJD, pool, body.limit ?? 20);

    return Response.json({ candidates });
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
}

