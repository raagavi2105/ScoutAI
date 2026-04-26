import { runPipeline } from "@/lib/orchestrator";
import type { PipelineRequest } from "@/types";

export async function POST(request: Request): Promise<Response> {
  let body: PipelineRequest;

  try {
    body = (await request.json()) as PipelineRequest;
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body.jd?.trim()) {
    return Response.json({ error: "jd is required" }, { status: 400 });
  }

  try {
    const result = await runPipeline(body);
    const rawApiKey = process.env.GROQ_API_KEY;
    const apiKey = rawApiKey?.trim().replace(/^"|"$/g, "");
    const aiMode = apiKey ? "llm" : "fallback";
    return Response.json({ ...result, aiMode });
  } catch (error) {
    console.error("[api/orchestrate] pipeline failed", error);
    return Response.json({ error: "Pipeline execution failed" }, { status: 500 });
  }
}

