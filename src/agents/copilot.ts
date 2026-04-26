import { callGroqJson } from "@/lib/groq";
import type { CopilotAnswer, PipelineResult, RankedCandidate } from "@/types";

// ── Smart heuristic — answers every question type without LLM ─────────────

function fmt(c: RankedCandidate): string {
  return `${c.name} (#${c.rank}, final:${c.finalScore}, match:${c.matchScore}, interest:${c.interestScore}, risk:${c.riskScore?.level ?? "?"}, exp:${c.experience}y, expFit:${c.breakdown.experienceFit})`;
}

function heuristicAnswer(question: string, result: PipelineResult): CopilotAnswer {
  const q = question.toLowerCase();
  const top = result.candidates;

  if (!top.length) {
    return { answer: "No candidates in the pipeline yet. Run a talent search first.", supportingSignals: [] };
  }

  // ── Lowest risk ────────────────────────────────────────────────────────
  if (/lowest.*(risk|safe)|least risk|safest/i.test(q)) {
    const lowRisk = top.filter((c) => c.riskScore?.level === "low").sort((a, b) => (a.riskScore?.percentage ?? 99) - (b.riskScore?.percentage ?? 99));
    if (lowRisk.length) {
      const best = lowRisk[0];
      return {
        answer: `${best.name} has the lowest hiring risk (${best.riskScore?.percentage ?? 0}% risk, ${best.riskScore?.level} level). ${best.experience} years experience with strong skill alignment. Final score: ${best.finalScore}.`,
        supportingSignals: [
          ...lowRisk.slice(0, 3).map((c) => `${c.name}: ${c.riskScore?.level} risk (${c.riskScore?.percentage ?? 0}%)`),
          `${top.filter((c) => c.riskScore?.level === "low").length} low-risk candidates total`,
        ],
      };
    }
    const sorted = [...top].sort((a, b) => (a.riskScore?.percentage ?? 99) - (b.riskScore?.percentage ?? 99));
    return { answer: `No low-risk candidates. Lowest risk is ${sorted[0].name} at ${sorted[0].riskScore?.percentage ?? "?"}% (${sorted[0].riskScore?.level ?? "medium"}).`, supportingSignals: [fmt(sorted[0])] };
  }

  // ── Needs screening / high risk ────────────────────────────────────────
  if (/more screening|screening|high risk|risky|flag/i.test(q)) {
    const highRisk = top.filter((c) => c.riskScore?.level === "high" || c.breakdown.missingSkills.length > 3);
    if (highRisk.length) {
      return {
        answer: `${highRisk.length} candidate${highRisk.length > 1 ? "s" : ""} need additional screening: ${highRisk.slice(0, 3).map((c) => c.name).join(", ")}. Reasons include high risk flags or significant skill gaps.`,
        supportingSignals: highRisk.slice(0, 3).map((c) => `${c.name}: risk=${c.riskScore?.level ?? "?"}, missing ${c.breakdown.missingSkills.length} skills`),
      };
    }
    return { answer: "No candidates flagged for additional screening — the shortlist looks solid.", supportingSignals: [`${top.length} candidates reviewed`] };
  }

  // ── Compare top 2 ──────────────────────────────────────────────────────
  if (/compare|vs\b|versus/i.test(q) && top.length >= 2) {
    const [a, b] = top;
    const winner = a.finalScore > b.finalScore ? a.name : a.finalScore < b.finalScore ? b.name : "tied";
    return {
      answer: `${a.name} vs ${b.name}:\n• ${a.name}: Final ${a.finalScore} | Match ${a.matchScore} | Interest ${a.interestScore} | Risk ${a.riskScore?.level ?? "?"} | Exp ${a.experience}y (${a.breakdown.experienceFit} fit)\n• ${b.name}: Final ${b.finalScore} | Match ${b.matchScore} | Interest ${b.interestScore} | Risk ${b.riskScore?.level ?? "?"} | Exp ${b.experience}y (${b.breakdown.experienceFit} fit)\n\n${winner !== "tied" ? `${winner} leads overall.` : "Both are evenly matched."}`,
      supportingSignals: [
        `${a.name} matched: ${a.breakdown.skillMatches.join(", ") || "none"}`,
        `${b.name} matched: ${b.breakdown.skillMatches.join(", ") || "none"}`,
        `Skill gap: ${a.breakdown.missingSkills.length} vs ${b.breakdown.missingSkills.length} missing`,
      ],
    };
  }

  // ── Why ranked / explain specific candidate ────────────────────────────
  const namedMatch = top.find((c) => c.name.toLowerCase().split(" ").some((part) => q.includes(part)));
  if (/why|explain|reason|ranked/i.test(q) && namedMatch) {
    const c = namedMatch;
    return {
      answer: `${c.name} is ranked #${c.rank} with a final score of ${c.finalScore} (${c.matchScore} × 0.6 + ${c.interestScore} × 0.4).\n\nMatch (${c.matchScore}): ${c.breakdown.skillMatches.length} of ${c.breakdown.skillMatches.length + c.breakdown.missingSkills.length} required skills matched — ${c.breakdown.skillMatches.slice(0, 4).join(", ")}.\nInterest (${c.interestScore}): ${c.reasoning}\nExperience: ${c.experience}y (${c.breakdown.experienceFit} fit). Risk: ${c.riskScore?.level ?? "N/A"}.`,
      supportingSignals: [
        `Matched: ${c.breakdown.skillMatches.join(", ") || "none"}`,
        `Missing: ${c.breakdown.missingSkills.slice(0, 3).join(", ") || "none"}`,
        `Final = 0.6 × ${c.matchScore} + 0.4 × ${c.interestScore} = ${c.finalScore}`,
      ],
    };
  }

  // ── Explain ranking (generic) ──────────────────────────────────────────
  if (/explain.*rank|ranking|shortlist|how.*score|score.*work/i.test(q)) {
    return {
      answer: `Candidates are ranked by Final Score = 0.6 × Match Score + 0.4 × Interest Score.\n\nTop 3:\n${top.slice(0, 3).map((c) => `• ${c.name} — Final: ${c.finalScore} | Match: ${c.matchScore} | Interest: ${c.interestScore}`).join("\n")}`,
      supportingSignals: top.slice(0, 3).map((c) => fmt(c)),
    };
  }

  // ── Best fit / immediate hire ──────────────────────────────────────────
  if (/best fit|immediate hire|hire now|ready|strongest fit/i.test(q)) {
    const readyNow = top.find((c) => c.breakdown.experienceFit === "strong" && (c.riskScore?.level === "low" || !c.riskScore));
    const pick = readyNow ?? top[0];
    return {
      answer: `${pick.name} is the best candidate for immediate hire. ${pick.experience} years of experience (${pick.breakdown.experienceFit} fit), risk level ${pick.riskScore?.level ?? "low"}, final score ${pick.finalScore}. Skills matched: ${pick.breakdown.skillMatches.slice(0, 4).join(", ")}.`,
      supportingSignals: [
        `Match: ${pick.matchScore} | Interest: ${pick.interestScore} | Final: ${pick.finalScore}`,
        `Exp fit: ${pick.breakdown.experienceFit} | Risk: ${pick.riskScore?.level ?? "low"}`,
        `Missing skills: ${pick.breakdown.missingSkills.length === 0 ? "none" : pick.breakdown.missingSkills.slice(0, 3).join(", ")}`,
      ],
    };
  }

  // ── Skill gaps ─────────────────────────────────────────────────────────
  if (/skill.?gap|missing skill|gap/i.test(q)) {
    const top3 = top.slice(0, 3);
    return {
      answer: `Skill gaps in top 3 candidates:\n${top3.map((c) => `• ${c.name}: missing ${c.breakdown.missingSkills.length === 0 ? "none" : c.breakdown.missingSkills.slice(0, 3).join(", ")}`).join("\n")}`,
      supportingSignals: top3.map((c) => `${c.name}: ${c.breakdown.missingSkills.length} skills to fill`),
    };
  }

  // ── Strongest technical ────────────────────────────────────────────────
  if (/strong.*technical|technical.*strong|highest match|most skilled/i.test(q)) {
    const byMatch = [...top].sort((a, b) => b.matchScore - a.matchScore)[0];
    return {
      answer: `${byMatch.name} has the strongest technical fit with a match score of ${byMatch.matchScore}. They matched ${byMatch.breakdown.skillMatches.length} required skills: ${byMatch.breakdown.skillMatches.slice(0, 5).join(", ")}.`,
      supportingSignals: [
        `Match score: ${byMatch.matchScore}`,
        `Skills matched: ${byMatch.breakdown.skillMatches.join(", ") || "none"}`,
        `Experience: ${byMatch.experience}y (${byMatch.breakdown.experienceFit} fit)`,
      ],
    };
  }

  // ── Outreach / draft message ───────────────────────────────────────────
  if (/outreach|message|email|draft/i.test(q)) {
    const target = namedMatch ?? top[0];
    return {
      answer: `Outreach for ${target.name}:\n\n${target.outreachMessage}`,
      supportingSignals: [`Interest score: ${target.interestScore}`, `Final score: ${target.finalScore}`],
    };
  }

  // ── Default: top 3 summary ─────────────────────────────────────────────
  return {
    answer: `Top 3 candidates for the ${result.parsedJD.role} role:\n${top.slice(0, 3).map((c) => `• #${c.rank} ${c.name} — Final: ${c.finalScore} | Match: ${c.matchScore} | Interest: ${c.interestScore} | Risk: ${c.riskScore?.level ?? "?"}`).join("\n")}`,
    supportingSignals: top.slice(0, 3).map((c) => fmt(c)),
  };
}

// ── Slim payload for LLM (avoid token limit on 20-candidate JSON) ─────────
function buildSlimPayload(result: PipelineResult) {
  return {
    role: result.parsedJD.role,
    skills: result.parsedJD.skills,
    minExperience: result.parsedJD.minExperience,
    candidates: result.candidates.slice(0, 8).map((c) => ({
      rank: c.rank,
      name: c.name,
      finalScore: c.finalScore,
      matchScore: c.matchScore,
      interestScore: c.interestScore,
      experience: c.experience,
      experienceFit: c.breakdown.experienceFit,
      locationFit: c.breakdown.locationFit,
      skillMatches: c.breakdown.skillMatches,
      missingSkills: c.breakdown.missingSkills.slice(0, 4),
      risk: c.riskScore?.level ?? "unknown",
      riskPct: c.riskScore?.percentage ?? 0,
      reasoning: c.reasoning,
    })),
  };
}

// ── Main export ────────────────────────────────────────────────────────────
export async function answerRecruiterQuestion(
  question: string,
  result: PipelineResult,
): Promise<CopilotAnswer> {
  const llm = await callGroqJson<CopilotAnswer>([
    {
      role: "system",
      content: `You are a recruiter copilot. Answer the question using ONLY the pipeline data provided.
Return strict JSON: { "answer": string, "supportingSignals": string[] }.
- answer: concise, evidence-based, names real candidates by name
- supportingSignals: 2-4 short evidence strings (e.g. "Rahul: match 83, risk low")
DO NOT say "Candidate 1" — always use real names from the data.`,
    },
    {
      role: "user",
      content: `Question: ${question}\n\nData: ${JSON.stringify(buildSlimPayload(result))}`,
    },
  ], "copilot");

  // Validate LLM response properly
  if (llm?.answer && typeof llm.answer === "string" && llm.answer.length > 10) {
    return {
      answer: llm.answer,
      supportingSignals: Array.isArray(llm.supportingSignals) ? llm.supportingSignals : [],
    };
  }

  // Smart fallback — always gives a useful, question-specific answer
  return heuristicAnswer(question, result);
}
