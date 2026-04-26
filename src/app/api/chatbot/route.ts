type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = process.env.GROQ_MODEL ?? "llama-3.1-8b-instant";

function sanitizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is ChatMessage => {
      if (!item || typeof item !== "object") return false;
      const c = item as Record<string, unknown>;
      return (c.role === "user" || c.role === "assistant") && typeof c.content === "string" && c.content.trim().length > 0;
    })
    .slice(-10);
}

function buildSystemPrompt(candidateSummary: string | undefined): string {
  const base =
    "You are a Talent Scout AI Assistant. Answer questions about specific candidates by referencing their real names, scores, skills, and fit signals. Be concise and evidence-based. Never say 'Candidate 1' — always use real names.";
  if (!candidateSummary) return base + " No pipeline has been run yet — ask the user to run a search first.";
  return `${base}\n\nCURRENT PIPELINE DATA:\n${candidateSummary}\n\nUse this data to answer all questions. Reference candidate names and exact numbers from the data above.`;
}

type ParsedCandidate = {
  rank: number;
  name: string;
  finalScore: number;
  matchScore: number;
  interestScore: number;
  lines: string[];
};

function parseCandidatesFromSummary(summary: string): ParsedCandidate[] {
  const candidates: ParsedCandidate[] = [];
  let current: ParsedCandidate | null = null;

  for (const line of summary.split("\n")) {
    const m = line.match(/^#(\d+)\s+(.+?)\s+\|\s+FinalScore:\s*(\d+)\s+\|\s+Match:\s*(\d+)\s+\|\s+Interest:\s*(\d+)/);
    if (m) {
      if (current) candidates.push(current);
      current = {
        rank: parseInt(m[1]),
        name: m[2].trim(),
        finalScore: parseInt(m[3]),
        matchScore: parseInt(m[4]),
        interestScore: parseInt(m[5]),
        lines: [line],
      };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) candidates.push(current);
  return candidates;
}

function getLine(lines: string[], key: string): string {
  return lines.find((l) => l.includes(key))?.replace(new RegExp(`.*${key}`), "").trim() ?? "";
}

function heuristicAnswer(question: string, candidateSummary: string): string {
  const q = question.toLowerCase();
  const candidates = parseCandidatesFromSummary(candidateSummary);

  if (!candidates.length) {
    return "No candidate data is loaded yet. Please run a talent search on the Scout page first, then ask me anything.";
  }

  const top = candidates[0];

  // best fit / top candidate
  if (/best fit|best candidate|top candidate|who.*fit|recommend|who should|hire/i.test(q)) {
    const skills = getLine(top.lines, "Matched Skills:");
    const rec = getLine(top.lines, "Recommendation:");
    const role = getLine(top.lines, "Current Role:").split("|")[0].trim();
    return (
      `The best fit is ${top.name} (Final Score: ${top.finalScore} | Match: ${top.matchScore} | Interest: ${top.interestScore}).\n` +
      `Role: ${role}\n` +
      (skills ? `Matched skills: ${skills}\n` : "") +
      (rec ? `Recommendation: ${rec}` : "")
    ).trim();
  }

  // compare top 2
  if (/compare|vs\b|versus/i.test(q) && candidates.length >= 2) {
    const [a, b] = candidates;
    const aRole = getLine(a.lines, "Current Role:").split("|")[0].trim();
    const bRole = getLine(b.lines, "Current Role:").split("|")[0].trim();
    return (
      `#1 ${a.name} — Score: ${a.finalScore} | Match: ${a.matchScore} | Interest: ${a.interestScore} | Role: ${aRole}\n` +
      `#2 ${b.name} — Score: ${b.finalScore} | Match: ${b.matchScore} | Interest: ${b.interestScore} | Role: ${bRole}\n\n` +
      `${a.name} leads on final score by ${a.finalScore - b.finalScore} points.`
    );
  }

  // ranking / shortlist / list
  if (/rank|shortlist|list|top \d|all candidate/i.test(q)) {
    return (
      "Current ranked shortlist:\n" +
      candidates
        .slice(0, 5)
        .map((c) => `#${c.rank} ${c.name} — Score: ${c.finalScore} (Match: ${c.matchScore} | Interest: ${c.interestScore})`)
        .join("\n")
    );
  }

  // risk
  if (/risk/i.test(q)) {
    const withRisk = candidates.filter((c) => c.lines.some((l) => l.includes("Risk:")));
    if (!withRisk.length) {
      return "Risk data not available in the current pipeline run.";
    }
    const sorted = withRisk.map((c) => ({ c, risk: getLine(c.lines, "Risk:") }));
    const low = sorted.filter((x) => x.risk.toLowerCase().startsWith("low"));
    if (low.length) {
      return "Lowest-risk candidates: " + low.map((x) => `${x.c.name} (${x.risk})`).join(", ");
    }
    return "Risk summary: " + sorted.slice(0, 3).map((x) => `${x.c.name}: ${x.risk}`).join(" | ");
  }

  // outreach / email / message for a specific person
  if (/outreach|message|email/i.test(q)) {
    const named = candidates.find((c) =>
      c.name
        .toLowerCase()
        .split(" ")
        .some((part) => q.includes(part)),
    );
    const target = named ?? top;
    const outreach = getLine(target.lines, "Outreach:");
    return outreach
      ? `Outreach message for ${target.name}:\n\n${outreach}`
      : `No outreach message found for ${target.name}.`;
  }

  // why ranked / explain
  if (/why|explain|reason/i.test(q)) {
    const named = candidates.find((c) =>
      c.name
        .toLowerCase()
        .split(" ")
        .some((part) => q.includes(part)),
    );
    const target = named ?? top;
    const skills = getLine(target.lines, "Matched Skills:");
    const expFit = getLine(target.lines, "Exp Fit:");
    const locFit = getLine(target.lines, "Location Fit:");
    return (
      `${target.name} is ranked #${target.rank} because:\n` +
      `• Final Score: ${target.finalScore} (60% match + 40% interest)\n` +
      `• Match Score: ${target.matchScore} | Interest Score: ${target.interestScore}\n` +
      (skills ? `• Matched skills: ${skills}\n` : "") +
      `• Experience fit: ${expFit || "N/A"} | Location fit: ${locFit || "N/A"}`
    ).trim();
  }

  // skills / strengths
  if (/skill|strength/i.test(q)) {
    return (
      "Top 3 candidates by skills:\n" +
      candidates.slice(0, 3).map((c) => {
        const skills = getLine(c.lines, "Matched Skills:") || getLine(c.lines, "Skills:");
        return `${c.name}: ${skills}`;
      }).join("\n")
    );
  }

  // default — top 3 summary
  return (
    "Here are the top 3 candidates from the current pipeline:\n" +
    candidates
      .slice(0, 3)
      .map(
        (c) =>
          `#${c.rank} ${c.name} — Score: ${c.finalScore} (Match: ${c.matchScore} | Interest: ${c.interestScore})`,
      )
      .join("\n") +
    "\n\nAsk me about a specific candidate, their ranking, risk, or outreach message."
  );
}

export async function POST(request: Request): Promise<Response> {
  let body: { message?: string; messages?: unknown; candidateSummary?: string };

  try {
    body = (await request.json()) as { message?: string; messages?: unknown; candidateSummary?: string };
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const message = body.message?.trim();
  if (!message) return Response.json({ error: "message is required" }, { status: 400 });
  if (message.length > 2000) return Response.json({ error: "message exceeds 2000 characters" }, { status: 400 });

  const history = sanitizeMessages(body.messages);
  const rawApiKey = process.env.GROQ_API_KEY;
  const apiKey = rawApiKey?.trim().replace(/^"|"$/g, "");

  if (!apiKey) {
    // No API key — use heuristic if candidate data is available
    if (body.candidateSummary) {
      return Response.json({ answer: heuristicAnswer(message, body.candidateSummary), fallback: true });
    }
    return Response.json({ error: "GROQ_API_KEY is missing." }, { status: 503 });
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        temperature: 0.35,
        messages: [
          { role: "system", content: buildSystemPrompt(body.candidateSummary) },
          ...history.map((e) => ({ role: e.role, content: e.content })),
          { role: "user", content: message },
        ],
      }),
    });

    if (!response.ok) {
      const bodyText = await response.text();
      const isRateLimit = response.status === 429;

      // Rate limit or server error — fall back to heuristic if we have candidate data
      if ((isRateLimit || response.status >= 500) && body.candidateSummary) {
        const fallbackAnswer = heuristicAnswer(message, body.candidateSummary);
        const note = isRateLimit
          ? "\n\n_(AI rate limit reached — answering from pipeline data directly)_"
          : "\n\n_(AI temporarily unavailable — answering from pipeline data)_";
        return Response.json({ answer: fallbackAnswer + note, fallback: true });
      }

      return Response.json({ error: `Groq request failed (${response.status}): ${bodyText}` }, { status: 502 });
    }

    const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const answer = payload.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      if (body.candidateSummary) {
        return Response.json({ answer: heuristicAnswer(message, body.candidateSummary), fallback: true });
      }
      return Response.json({ error: "Groq response did not include message content" }, { status: 502 });
    }

    return Response.json({ answer });
  } catch {
    // Network failure — fall back to heuristic
    if (body.candidateSummary) {
      return Response.json({
        answer: heuristicAnswer(message, body.candidateSummary) + "\n\n_(AI service unreachable — answering from pipeline data)_",
        fallback: true,
      });
    }
    return Response.json({ error: "AI service unavailable" }, { status: 502 });
  }
}