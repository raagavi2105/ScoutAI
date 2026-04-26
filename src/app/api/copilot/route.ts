import { answerRecruiterQuestion } from "@/agents/copilot";
import type { PipelineResult } from "@/types";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      question?: string;
      result?: PipelineResult;
    };

    if (!body.question || !body.result) {
      return Response.json({ error: "question and result are required" }, { status: 400 });
    }

    const copilot = await answerRecruiterQuestion(body.question, body.result);
    return Response.json(copilot);
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
}

