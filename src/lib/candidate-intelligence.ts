import { calculateRiskScore } from "@/lib/risk";
import { loadCandidates, getUploadedCandidates } from "@/lib/candidate-store";
import type { CandidateProfile, ConversationMessage, MatchBreakdown, RankedCandidate } from "@/types";

const CORE_SKILLS = ["Python", "LLMs", "NLP", "RAG", "MLOps", "LangChain", "FastAPI"];

function buildBreakdown(candidate: CandidateProfile): MatchBreakdown {
  const skillSet = new Set(candidate.skills.map((s) => s.toLowerCase()));
  const skillMatches = CORE_SKILLS.filter((s) => skillSet.has(s.toLowerCase()));
  const missingSkills = CORE_SKILLS.filter((s) => !skillSet.has(s.toLowerCase()));

  return {
    skillMatches,
    missingSkills,
    experienceFit: candidate.experience >= 5 ? "strong" : candidate.experience >= 3 ? "partial" : "weak",
    locationFit: /hyderabad|mountain view|bangalore|chennai|mumbai/i.test(candidate.location) ? "strong" : "partial",
    notes: [
      `${candidate.experience} years of experience in ${candidate.currentRole}.`,
      `${skillMatches.length} of ${CORE_SKILLS.length} core skills matched.`,
    ],
  };
}

function getDeterministicSignal(value: string): number {
  return [...value].reduce((acc, char) => acc + char.charCodeAt(0), 0) % 20;
}

// Generates a realistic general outreach conversation for pool candidates
// (not JD-specific — used on /candidates/[id] page)
function buildPoolConversation(candidate: CandidateProfile): ConversationMessage[] {
  const first = candidate.name.split(" ")[0];
  const topSkills = candidate.skills.slice(0, 3).join(", ");
  const isHighExp = candidate.experience >= 5;

  return [
    {
      role: "recruiter",
      message: `Hi ${first}, I came across your profile and was impressed by your background in ${topSkills}. I'm a recruiter at Deccan AI — we're a Prosus-backed AI model training startup partnering with Google DeepMind and Snowflake. We have openings for ${candidate.currentRole} profiles. Would you be open to a quick chat?`,
    },
    {
      role: "candidate",
      message: isHighExp
        ? `Hi! Thanks for reaching out. Deccan AI sounds interesting — I've heard of your work in AI evaluation. I'm currently settled in my role but always open to hearing about exciting opportunities. What kind of work would this involve?`
        : `Hi, thanks for the message! I'm fairly early in my career and actively looking for the right opportunity to grow. Deccan AI sounds like a great place to learn. Tell me more about the role!`,
    },
    {
      role: "recruiter",
      message: `Great to hear! At Deccan AI you'd be working on cutting-edge AI systems — building infrastructure that powers LLM training and evaluation for top AI labs. The team is small, moves fast, and gives you full ownership. Based on your ${candidate.experience} years in ${candidate.currentRole} and skills in ${topSkills}, you'd be a strong fit. What's your current notice period?`,
    },
    {
      role: "candidate",
      message: isHighExp
        ? `My notice period is 30 days. I'm genuinely interested — the ownership aspect is what I look for. Could you share more about the tech stack and the team size? I'd want to make sure it's the right step before proceeding.`
        : `I can join pretty quickly — 2 weeks at most. I'm excited about the opportunity to work on real AI infrastructure. I'd love to know more about the growth path and mentorship available at Deccan AI.`,
    },
    {
      role: "recruiter",
      message: `Perfect! The stack is modern — Python, LLMs, LangChain, cloud infra. Team is 30–50 people, very high-calibre (IIT/IIM alumni, ex-Google). We run a 3-round process: technical deep-dive, execution round, and culture fit. Comp is competitive with equity. Can I send you a calendar invite for a 30-min intro call this week?`,
    },
  ];
}

function enrichCandidate(candidate: CandidateProfile, rank: number): RankedCandidate {
  const breakdown = buildBreakdown(candidate);
  const skillCoverage = Math.round((breakdown.skillMatches.length / CORE_SKILLS.length) * 100);
  const experienceBoost = Math.min(candidate.experience * 3, 18);
  const matchScore = Math.min(97, 52 + skillCoverage / 2 + experienceBoost);
  const interestScore = Math.min(95, 56 + getDeterministicSignal(candidate.name) + candidate.experience);
  const finalScore = Math.round(matchScore * 0.6 + interestScore * 0.4);

  const enriched: RankedCandidate = {
    ...candidate,
    rank,
    matchScore,
    similarity: Number((matchScore / 100).toFixed(2)),
    breakdown,
    interestScore,
    reasoning: `${candidate.name} aligns with ${breakdown.skillMatches.length} core skills and shows stable career trajectory.`,
    outreachMessage: `Hi ${candidate.name},\n\nYour background in ${candidate.currentRole} and strengths in ${breakdown.skillMatches.slice(0, 3).join(", ")} make you a strong fit for our current AI openings at Deccan AI.\n\nWe're backed by Prosus Ventures and partner with Google DeepMind. Would you be open to a quick chat?`,
    signals: [
      `${breakdown.skillMatches.length} core skill matches`,
      `${candidate.experience} years experience`,
      `${candidate.location} market fit`,
    ],
    finalScore,
    conversation: buildPoolConversation(candidate),
    intelligenceReport: {
      strengths: [
        `${candidate.experience}+ years in applied AI and engineering roles`,
        `Hands-on with ${breakdown.skillMatches.slice(0, 3).join(", ") || candidate.skills.slice(0, 2).join(", ")}`,
      ],
      weaknesses: breakdown.missingSkills.length
        ? [`Missing ${breakdown.missingSkills.length} skills: ${breakdown.missingSkills.slice(0, 2).join(", ")}`]
        : ["No material skill gaps identified"],
      careerTrajectory: `${candidate.currentRole} progressing toward senior ownership tracks.`,
      recommendation:
        breakdown.missingSkills.length > 2
          ? "Consider for shortlist with training plan."
          : "Strong shortlist recommendation for interview.",
    },
  };

  enriched.riskScore = calculateRiskScore(enriched);
  return enriched;
}

export function getCandidatePoolRanked(): RankedCandidate[] {
  const all = [...loadCandidates(), ...getUploadedCandidates()];
  return all
    .map((c, i) => enrichCandidate(c, i + 1))
    .sort((a, b) => b.finalScore - a.finalScore)
    .map((c, i) => ({ ...c, rank: i + 1 }));
}

export function getCandidateById(id: string): RankedCandidate | undefined {
  return getCandidatePoolRanked().find((c) => c.id === id);
}
