import { callGroqJson } from "@/lib/groq";
import { clampScore } from "@/lib/nlp";
import type { CandidateMatch, ConversationMessage, InterestEvaluation, ParsedJD } from "@/types";

function heuristicConversation(candidate: CandidateMatch, parsedJD: ParsedJD): ConversationMessage[] {
  const firstName = candidate.name.split(" ")[0];
  const matchedSkillsStr = candidate.breakdown.skillMatches.slice(0, 3).join(", ") || candidate.skills.slice(0, 2).join(", ");
  const skillAlignment = parsedJD.skills.length
    ? candidate.breakdown.skillMatches.length / parsedJD.skills.length
    : 0.5;
  const isHighMatch = skillAlignment >= 0.5;
  const isMediumMatch = skillAlignment >= 0.25 && skillAlignment < 0.5;

  return [
    {
      role: "recruiter",
      message: `Hi ${firstName}, I came across your profile and was really impressed by your background in ${matchedSkillsStr}. We're hiring a ${parsedJD.role} at Deccan AI — a high-growth AI startup backed by Prosus Ventures. Would you be open to a quick chat?`,
    },
    {
      role: "candidate",
      message: isHighMatch
        ? `Hi! Thanks for reaching out — Deccan AI looks really interesting. I've actually been following your work with Google DeepMind. What does the ${parsedJD.role} role involve day-to-day?`
        : isMediumMatch
          ? `Hi, thanks for reaching out. Deccan AI sounds interesting. I'm open to learning more, though I'd want to understand how my ${candidate.currentRole} experience translates to this role specifically.`
          : `Hi, appreciate the message. I'll be honest — I'm pretty settled where I am right now and the role seems like a stretch from what I currently do. What makes you think I'd be a good fit?`,
    },
    {
      role: "recruiter",
      message: isHighMatch
        ? `Great to hear! At Deccan AI you'd work on ${parsedJD.role.toLowerCase()} — directly powering LLM training for top AI labs. Small team, full ownership, fast execution. Your background in ${matchedSkillsStr} is exactly what we need. What's your current situation?`
        : `Fair question! We see potential in your ${candidate.currentRole} background — especially ${matchedSkillsStr || "your core skills"}. The ${parsedJD.role} role has a learning curve but we invest heavily in growth. That said, I'd want to be transparent: there are ${candidate.breakdown.missingSkills.length} areas you'd need to ramp up on.`,
    },
    {
      role: "candidate",
      message: isHighMatch
        ? `That sounds compelling! I've been hands-on with ${matchedSkillsStr} and love the idea of owning systems end-to-end. I'm definitely open to exploring further — could we schedule a call this week?`
        : isMediumMatch
          ? `I appreciate the honesty. I'm open to exploring but would need to understand the ramp-up support and how long it realistically takes to get up to speed. Could we set up a 20-min call?`
          : `I appreciate you being straight with me. Honestly, the ${candidate.breakdown.missingSkills.slice(0, 2).join(" and ")} gap is significant. I'm not sure this is the right move for me right now. Maybe revisit in 6-12 months?`,
    },
    {
      role: "recruiter",
      message: isHighMatch
        ? `Perfect — let's set up a call! 3-round process: project deep-dive, technical execution, culture fit. IIT/IIM alumni, ex-Google team, competitive compensation + equity. Does Thursday 3 PM IST work?`
        : isMediumMatch
          ? `Absolutely, a 20-min call sounds great. We can walk through the role and assess fit together — no commitment needed. I'll send over a calendar link. Looking forward to it!`
          : `I completely understand — appreciate the candid response. I'll keep your profile for future openings that might be a better match. Best of luck in your current role!`,
    },
  ];
}

const TECH_SIGNALS = ["engineer", "developer", "backend", "ml ", "researcher", "data ", "devops", "tester", "robotics"];
const NONTEC_SIGNALS = ["marketer", "marketing", "devrel", "bizops", "biz ops", "content manager", "program manager", "trainer", "designer", "operations specialist", "founder's office"];

function detectRoleMismatch(candidateRole: string, jdRole: string): boolean {
  const c = candidateRole.toLowerCase();
  const j = jdRole.toLowerCase();
  const isCandTech = TECH_SIGNALS.some((t) => c.includes(t));
  const isJDNonTech = NONTEC_SIGNALS.some((t) => j.includes(t));
  const isCandNonTech = NONTEC_SIGNALS.some((t) => c.includes(t));
  const isJDTech = TECH_SIGNALS.some((t) => j.includes(t));
  return (isCandTech && isJDNonTech) || (isCandNonTech && isJDTech);
}

function heuristicInterest(candidate: CandidateMatch, parsedJD: ParsedJD): InterestEvaluation {
  const skillAlignment = parsedJD.skills.length
    ? candidate.breakdown.skillMatches.length / parsedJD.skills.length
    : 0.5;

  // Base heavily weighted on skill alignment — low skill match = low interest
  // 0% → base 20, 50% → base 45, 100% → base 70
  const base = 20 + skillAlignment * 50;
  const expBonus = candidate.breakdown.experienceFit === "strong" ? 15 : candidate.breakdown.experienceFit === "partial" ? 7 : 0;
  const locationBonus = candidate.breakdown.locationFit === "strong" ? 10 : candidate.breakdown.locationFit === "partial" ? 4 : 0;

  // Role family mismatch (e.g. backend engineer for marketing role) tanks interest
  const mismatchPenalty = detectRoleMismatch(candidate.currentRole, parsedJD.role) ? 22 : 0;

  const score = base + expBonus + locationBonus - mismatchPenalty;
  // Effective range: 20 (0% skill, weak fit) → 95 (100% skill, strong fit)

  const matchedStr = candidate.breakdown.skillMatches.slice(0, 3).join(", ") || "general background";
  const missingCount = candidate.breakdown.missingSkills.length;

  const reasoning = skillAlignment >= 0.6
    ? `${candidate.name} shows strong alignment: ${matchedStr} directly match this ${parsedJD.role} role. Career trajectory and experience level support a genuine move.`
    : skillAlignment >= 0.3
      ? `${candidate.name} has partial overlap (${matchedStr}) but is missing ${missingCount} key skill${missingCount !== 1 ? "s" : ""}. Moderate interest — would likely need role clarity before committing.`
      : `${candidate.name}'s current profile (${candidate.currentRole}) has limited overlap with this ${parsedJD.role} role. Low predicted interest — significant skill gap of ${missingCount} skills.`;

  const outreachMessage = `Hi ${candidate.name.split(" ")[0]},\n\nYour work as a ${candidate.currentRole} with hands-on ${candidate.skills.slice(0, 4).join(", ")} experience stood out for our ${parsedJD.role} role at Deccan AI.\n\nWe're backed by Prosus Ventures, partnering with Google DeepMind and Snowflake. You'd have full ownership and work on frontier AI systems.\n\nWould you be open to a short chat this week?`;

  return {
    interestScore: clampScore(score),
    reasoning,
    outreachMessage,
    signals: [
      `Skill alignment: ${(skillAlignment * 100).toFixed(0)}%`,
      `Experience: ${candidate.experience} years`,
      `Location fit: ${candidate.breakdown.locationFit}`,
    ],
    conversation: heuristicConversation(candidate, parsedJD),
  };
}

export async function evaluateInterest(
  candidate: CandidateMatch,
  parsedJD: ParsedJD,
): Promise<InterestEvaluation> {
  const llm = await callGroqJson<InterestEvaluation>([
    {
      role: "system",
      content: `You are an AI recruiter evaluating candidate-job fit for Deccan AI, an AI model training startup backed by Prosus Ventures. Return strict JSON with these fields:

- interestScore: number 0-100. MUST correlate with skill overlap. Enforce these bands strictly:
  • Skill overlap <25%: score MUST be 20-45 — candidate is not a fit, would not genuinely engage
  • Skill overlap 25-50%: score MUST be 45-65 — partial interest, would ask questions before committing
  • Skill overlap 50-75%: score MUST be 62-80 — real interest, likely to progress
  • Skill overlap >75%: score can be 75-95 — strong interest, clear career alignment
  Never give 80+ to a candidate with <50% skill overlap. Interest = fit × motivation, not just enthusiasm.

- reasoning: 2-3 sentences referencing specific skills and career signals

- outreachMessage: personalized recruiter outreach to this candidate mentioning Deccan AI, their specific skills, and the role

- signals: exactly 3 concise evidence strings

- conversation: array of exactly 5 objects with "role" ("recruiter" or "candidate") and "message" (string).
  This is a simulated recruiter-candidate WhatsApp/LinkedIn conversation. It must:
  1. Start with recruiter outreach mentioning ${parsedJD.role} at Deccan AI
  2. Have candidate responding authentically (enthusiastic if high interest, cautious if low)
  3. Recruiter follows up with specific role details and asks about availability
  4. Candidate responds revealing their actual interest level, timeline, and asks clarifying questions
  5. Recruiter closes with next steps (call scheduling / more info)
  Make the conversation feel REAL. High interest candidates should sound excited. Low interest should sound hesitant.

Vary scores — do NOT return 85 for every candidate.`,
    },
    {
      role: "user",
      content: `Candidate:\n${JSON.stringify({
        name: candidate.name,
        currentRole: candidate.currentRole,
        skills: candidate.skills,
        experience: candidate.experience,
        location: candidate.location,
        careerMismatch: detectRoleMismatch(candidate.currentRole, parsedJD.role),
        breakdown: { skillMatches: candidate.breakdown.skillMatches, missingSkills: candidate.breakdown.missingSkills, experienceFit: candidate.breakdown.experienceFit },
      })}\n\nJob:\n${JSON.stringify({ role: parsedJD.role, skills: parsedJD.skills, minExperience: parsedJD.minExperience, location: parsedJD.location })}\n\nIMPORTANT: If careerMismatch=true, this candidate's career path is fundamentally different from the role. Interest score MUST be below 55 — they would not genuinely transition.`,
    },
  ], "copilot");

  if (
    llm?.interestScore !== undefined &&
    llm.reasoning &&
    llm.outreachMessage &&
    Array.isArray(llm.conversation) &&
    llm.conversation.length >= 4
  ) {
    return {
      interestScore: clampScore(llm.interestScore),
      reasoning: llm.reasoning,
      outreachMessage: llm.outreachMessage,
      signals: llm.signals ?? [],
      conversation: llm.conversation.slice(0, 6),
    };
  }

  return heuristicInterest(candidate, parsedJD);
}
