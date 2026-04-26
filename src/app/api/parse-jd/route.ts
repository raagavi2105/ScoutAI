import { parseJD } from "@/agents/jd-parser";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { jd?: string };
    if (!body.jd?.trim()) {
      return Response.json({ error: "jd is required" }, { status: 400 });
    }

    const parsedJD = await parseJD(body.jd);
    return Response.json({ parsedJD });
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
}

